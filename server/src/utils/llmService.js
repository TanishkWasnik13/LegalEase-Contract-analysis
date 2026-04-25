/**
 * LegalEase — LLM Service (Gemini API)
 *
 * Uses Google Gemini to generate plain-English explanations,
 * risk reasoning, and safer clause alternatives for flagged clauses.
 *
 * This is the "Advisor" model in the hybrid architecture:
 *   Legal-BERT classifies → Gemini explains
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

let genAI = null;
let geminiModel = null;

function getModel() {
  if (!GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY not set — LLM explanations disabled');
    return null;
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    geminiModel = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.3,
        topP: 0.8,
        maxOutputTokens: 4096,
      },
    });
  }
  return geminiModel;
}

/**
 * System prompt that instructs Gemini to act as a legal analyst.
 */
const SYSTEM_PROMPT = `You are an expert legal contract analyst working for a contract intelligence platform called LegalEase.
Your role is to analyze contract clauses that have been flagged by an AI classifier and provide:
1. A clear, one-sentence summary of what the clause does.
2. A concise explanation of why it may be risky (or why it's safe).
3. Three levels of explanation:
   - "beginner": For someone with zero legal knowledge (plain everyday English)
   - "intermediate": For a business professional who understands basic contracts
   - "expert": For a lawyer or legal professional (use precise legal terminology)
4. A practical recommendation for how to handle this clause.

IMPORTANT RULES:
- Be specific and actionable. Do NOT give vague advice like "consult a lawyer."
- Reference the actual language in the clause when explaining risk.
- Keep each explanation level to 1-2 sentences maximum.
- If a clause is genuinely low-risk, say so clearly. Don't manufacture risk.
- Respond ONLY with valid JSON. No markdown, no code fences.`;

/**
 * Generate AI-powered explanations for classified clauses.
 *
 * @param {Array} clausesWithLabels - Array of:
 *   { text: string, label: string, riskLevel: string, riskScore: number }
 * @returns {Promise<Array|null>} Array of explanations or null if unavailable
 *
 * Each returned explanation:
 *   {
 *     summary: string,
 *     riskReason: string|null,
 *     explanations: { beginner: string, intermediate: string, expert: string },
 *     recommendation: string
 *   }
 */
export async function explainClauses(clausesWithLabels) {
  const model = getModel();
  if (!model) return null;
  if (!clausesWithLabels || clausesWithLabels.length === 0) return null;

  // Build the analysis prompt
  const clauseDescriptions = clausesWithLabels
    .map(
      (c, i) =>
        `Clause ${i + 1} [Type: ${c.label}, Risk: ${c.riskLevel}, Score: ${c.riskScore}/100]:\n"""${c.text.slice(0, 800)}"""`,
    )
    .join('\n\n');

  const userPrompt = `Analyze the following ${clausesWithLabels.length} contract clause(s).

${clauseDescriptions}

Respond with a JSON array where each element corresponds to one clause (in order) and has these exact fields:
{
  "summary": "one sentence summary",
  "riskReason": "why it's risky, or null if low risk",
  "explanations": {
    "beginner": "plain English explanation",
    "intermediate": "business-level explanation",
    "expert": "legal professional explanation"
  },
  "recommendation": "specific actionable advice"
}

Respond with ONLY the JSON array. No explanation outside the array.`;

  try {
    const result = await model.generateContent([
      { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
      { role: 'model', parts: [{ text: 'Understood. I will analyze the clauses and respond only with valid JSON.' }] },
      { role: 'user', parts: [{ text: userPrompt }] },
    ]);

    const responseText = result.response.text().trim();

    // Parse JSON from the response — handle potential markdown fencing
    let jsonStr = responseText;
    const fenceMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      jsonStr = fenceMatch[1].trim();
    }

    const explanations = JSON.parse(jsonStr);

    if (!Array.isArray(explanations)) {
      console.error('Gemini returned non-array response');
      return null;
    }

    // Validate structure of each explanation
    return explanations.map((exp) => ({
      summary: exp.summary || 'Clause analysis unavailable.',
      riskReason: exp.riskReason || null,
      explanations: {
        beginner: exp.explanations?.beginner || 'This clause needs manual review.',
        intermediate: exp.explanations?.intermediate || 'This clause requires professional review.',
        expert: exp.explanations?.expert || 'Clause analysis was not generated for this provision.',
      },
      recommendation: exp.recommendation || 'Review this clause carefully before signing.',
    }));
  } catch (error) {
    console.error('Gemini API error:', error.message);
    return null;
  }
}

/**
 * Generate a full contract summary using Gemini.
 *
 * @param {string} contractText - Full contract text
 * @param {object} analysisResults - The clause analysis results
 * @returns {Promise<string|null>} Executive summary or null
 */
export async function generateContractSummary(contractText, analysisResults) {
  const model = getModel();
  if (!model) return null;

  const { clauses, traps, gaps } = analysisResults;

  const highRisk = clauses.filter((c) => c.riskLevel === 'high');
  const trapList = traps.map((t) => `- ${t.type}: ${t.description}`).join('\n');
  const gapList = gaps.map((g) => `- ${g.title}: ${g.description}`).join('\n');

  const prompt = `You are a senior legal analyst. Write a concise executive summary (3-5 sentences) of this contract analysis.

Key findings:
- ${clauses.length} clauses analyzed
- ${highRisk.length} high-risk clauses found
- ${traps.length} hidden traps detected
- ${gaps.length} missing protections

${traps.length > 0 ? `Traps found:\n${trapList}` : ''}
${gaps.length > 0 ? `Gaps found:\n${gapList}` : ''}

High-risk clauses: ${highRisk.map((c) => c.type).join(', ') || 'None'}

Write the summary in plain English. Be specific. Focus on what the signer should know.
Respond with ONLY the summary text, no JSON or formatting.`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Contract summary generation failed:', error.message);
    return null;
  }
}
