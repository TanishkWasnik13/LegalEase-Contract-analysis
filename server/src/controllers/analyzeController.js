/**
 * LegalEase — Contract Analysis Controller
 *
 * Hybrid Multi-Model Architecture:
 *   1. Text → Clause segmentation
 *   2. Clauses → Legal-BERT (fine-tuned) for classification + risk scoring
 *   3. Flagged clauses → Gemini API for plain-English explanations
 *   4. Full analysis → JSON response to frontend
 *
 * Graceful degradation:
 *   - If ML service is down → falls back to keyword-matching rules
 *   - If Gemini API fails → falls back to hardcoded explanations
 */

import { classifyClauses } from '../utils/mlService.js';
import { explainClauses, generateContractSummary } from '../utils/llmService.js';

// ═══════════════════════════════════════════════════════
// FALLBACK: Keyword-matching rules (used when ML is down)
// ═══════════════════════════════════════════════════════

const clausePatterns = [
  {
    type: 'Payment',
    riskLevel: 'high',
    keywords: ['payment', 'invoice', 'late fee', 'interest', 'penalty', 'collection cost'],
    summary: 'Payment terms can create financial exposure if deadlines or penalties are aggressive.',
    riskReason: 'Tight payment windows, compound interest, or collection cost shifting usually increase financial risk.',
    explanation: {
      beginner: 'This clause controls when you pay and what happens if payment is late.',
      intermediate: 'This clause sets payment timing and may impose penalties for missed deadlines.',
      expert: 'This provision governs payment timing, default triggers, and any financial remedies tied to delinquency.',
    },
  },
  {
    type: 'Termination',
    riskLevel: 'high',
    keywords: ['terminate', 'termination', 'notice', 'cure period', 'breach', 'cancel'],
    summary: 'Termination rights determine how easily either side can exit the contract.',
    riskReason: 'Asymmetric termination rights or long cure periods can lock one party into an unfavorable deal.',
    explanation: {
      beginner: 'This clause explains when the contract can end.',
      intermediate: 'This clause defines who can end the contract and under what conditions.',
      expert: 'This provision allocates termination rights, notice obligations, and any cure mechanics.',
    },
  },
  {
    type: 'Liability',
    riskLevel: 'medium',
    keywords: ['liability', 'damages', 'indirect', 'consequential', 'cap'],
    summary: 'Liability limits tell you how much can be recovered if something goes wrong.',
    riskReason: 'A low liability cap or broad damage exclusions may leave you underprotected.',
    explanation: {
      beginner: 'This clause says how much each side can owe if there is a problem.',
      intermediate: 'This clause limits damages and recovery if one side causes a loss.',
      expert: 'This provision caps exposure and excludes specified categories of damages.',
    },
  },
  {
    type: 'Renewal',
    riskLevel: 'high',
    keywords: ['renew', 'renewal', 'auto-renew', 'automatic renewal', 'opt out'],
    summary: 'Renewal clauses can create hidden traps if they renew automatically or require long notice.',
    riskReason: 'Automatic renewal with a long opt-out period is a common cost trap.',
    explanation: {
      beginner: 'This clause says whether the contract renews automatically.',
      intermediate: 'This clause controls whether the contract renews and how to stop it.',
      expert: 'This provision governs evergreen renewal mechanics, notice windows, and pricing changes.',
    },
  },
  {
    type: 'Confidentiality',
    riskLevel: 'low',
    keywords: ['confidential', 'confidentiality', 'proprietary', 'non-disclosure', 'nda'],
    summary: 'Confidentiality clauses protect sensitive information exchanged under the agreement.',
    riskReason: null,
    explanation: {
      beginner: 'This clause keeps private information secret.',
      intermediate: 'This clause protects confidential and proprietary information shared by both parties.',
      expert: 'This provision imposes mutual confidentiality obligations over defined protected information.',
    },
  },
  {
    type: 'Data Protection',
    riskLevel: 'medium',
    keywords: ['data', 'privacy', 'gdpr', 'ccpa', 'security', 'personal data'],
    summary: 'Data handling clauses should define privacy, security, and compliance obligations.',
    riskReason: 'Missing privacy and security language can create compliance and operational risk.',
    explanation: {
      beginner: 'This clause explains how data and privacy must be handled.',
      intermediate: 'This clause covers privacy, security, and compliance rules for data processing.',
      expert: 'This provision governs data processing, privacy compliance, and technical safeguards.',
    },
  },
];

const gapCatalog = [
  {
    title: 'No Data Protection Clause',
    description: 'The contract does not clearly define data privacy, security, or compliance obligations.',
    recommendation: 'Add GDPR/CCPA language, a data processing addendum, and security obligations.',
    trigger: (text) => /data|privacy|gdpr|ccpa|personal data|security/i.test(text) === false,
  },
  {
    title: 'No Force Majeure Clause',
    description: 'There is no clause that addresses events outside either party\'s control.',
    recommendation: 'Add a force majeure clause covering suspension and termination rights after extended disruption.',
    trigger: (text) => /force majeure|act of god|unforeseeable/i.test(text) === false,
  },
  {
    title: 'No Dispute Resolution Mechanism',
    description: 'The contract does not define how disputes should be resolved.',
    recommendation: 'Add a negotiation, mediation, and arbitration sequence with governing law and venue.',
    trigger: (text) => /arbitration|mediation|dispute resolution|governing law/i.test(text) === false,
  },
  {
    title: 'No SLA / Performance Standards',
    description: 'No service levels or performance standards are defined.',
    recommendation: 'Define uptime, response time, and remedy thresholds for service failure.',
    trigger: (text) => /sla|service level|uptime|performance standard/i.test(text) === false,
  },
];

// ═══════════════════════════════════════════════════════
// Text processing helpers
// ═══════════════════════════════════════════════════════

function normalizeText(text = '') {
  return String(text).replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
}

function splitClauses(text) {
  const blocks = normalizeText(text)
    .split(/\n{2,}|\n(?=\d+\.\s|[A-Z][A-Z\s]{4,}:)/)
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (blocks.length > 1) return blocks;

  return normalizeText(text)
    .split(/(?<=[.?!])\s+(?=[A-Z\d])/)
    .map((segment) => segment.trim())
    .filter(Boolean);
}

function getRiskLevel(score) {
  if (score >= 70) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

// ═══════════════════════════════════════════════════════
// Fallback clause scoring (keyword-matching rules)
// ═══════════════════════════════════════════════════════

function scoreClauseFallback(clauseText) {
  const lower = clauseText.toLowerCase();
  let bestMatch = null;
  let strongestHits = 0;

  for (const pattern of clausePatterns) {
    const hits = pattern.keywords.reduce((count, keyword) => count + (lower.includes(keyword) ? 1 : 0), 0);
    if (hits > strongestHits) {
      strongestHits = hits;
      bestMatch = pattern;
    }
  }

  if (!bestMatch) {
    const score = 25 + Math.min(25, clauseText.length / 20);
    return {
      type: 'General',
      riskScore: Math.round(score),
      riskLevel: getRiskLevel(score),
      explanation: {
        beginner: 'This clause appears to be general contract language.',
        intermediate: 'This clause is general contract language and may need manual review.',
        expert: 'This clause does not match the high-risk patterns in the current rule set.',
      },
      riskReason: null,
      summary: 'General contract language detected.',
      source: 'rules',
    };
  }

  const score = bestMatch.riskLevel === 'high' ? 78 : bestMatch.riskLevel === 'medium' ? 56 : 24;
  return {
    type: bestMatch.type,
    riskScore: score,
    riskLevel: getRiskLevel(score),
    explanation: bestMatch.explanation,
    riskReason: bestMatch.riskReason,
    summary: bestMatch.summary,
    source: 'rules',
  };
}

// ═══════════════════════════════════════════════════════
// AI-powered clause classification (Legal-BERT)
// ═══════════════════════════════════════════════════════

async function classifyClausesWithFallback(clauseTexts) {
  // Try the ML service first (Legal-BERT)
  const mlPredictions = await classifyClauses(clauseTexts);

  if (mlPredictions && mlPredictions.length === clauseTexts.length) {
    console.log(`[AI] Classified ${clauseTexts.length} clauses via Legal-BERT`);
    return clauseTexts.map((text, i) => ({
      type: mlPredictions[i].label,
      riskScore: mlPredictions[i].risk_score,
      riskLevel: mlPredictions[i].risk_level,
      confidence: mlPredictions[i].confidence,
      source: 'ai',
    }));
  }

  // Fallback to keyword-matching rules
  console.log(`[Fallback] Using keyword rules for ${clauseTexts.length} clauses`);
  return clauseTexts.map((text) => scoreClauseFallback(text));
}

// ═══════════════════════════════════════════════════════
// AI-powered explanations (Gemini API)
// ═══════════════════════════════════════════════════════

function getDefaultExplanation(type) {
  const match = clausePatterns.find((p) => p.type.toLowerCase() === type.toLowerCase());
  if (match) {
    return {
      summary: match.summary,
      riskReason: match.riskReason,
      explanations: match.explanation,
      recommendation: 'Review this clause carefully before signing.',
    };
  }
  return {
    summary: `${type} clause detected.`,
    riskReason: null,
    explanations: {
      beginner: `This is a ${type.toLowerCase()} clause in the contract.`,
      intermediate: `This ${type.toLowerCase()} provision should be reviewed for completeness.`,
      expert: `This ${type.toLowerCase()} provision requires analysis in the context of the full agreement.`,
    },
    recommendation: 'Have a legal professional review this clause.',
  };
}

async function generateExplanationsWithFallback(classifiedClauses, clauseTexts) {
  // Build input for the LLM — only send non-trivial clauses to save API calls
  const clausesForLLM = classifiedClauses.map((c, i) => ({
    text: clauseTexts[i],
    label: c.type,
    riskLevel: c.riskLevel,
    riskScore: c.riskScore,
  }));

  // Try Gemini API
  const aiExplanations = await explainClauses(clausesForLLM);

  if (aiExplanations && aiExplanations.length === classifiedClauses.length) {
    console.log(`[AI] Generated explanations via Gemini for ${aiExplanations.length} clauses`);
    return aiExplanations;
  }

  // Fallback to hardcoded explanations
  console.log(`[Fallback] Using default explanations for ${classifiedClauses.length} clauses`);
  return classifiedClauses.map((c) => getDefaultExplanation(c.type));
}

// ═══════════════════════════════════════════════════════
// Trap and gap detection
// ═══════════════════════════════════════════════════════

function buildTrapsAndGaps(text) {
  const lower = text.toLowerCase();

  const traps = [];
  if (/auto[-\s]?renew|renewal/.test(lower)) {
    traps.push({
      id: 't1',
      type: 'Auto-Renewal Trap',
      severity: 'high',
      description: 'The contract appears to renew automatically, which can make exit timing difficult.',
      clauseRef: 'Renewal clause',
      recommendation: 'Shorten the notice period and require affirmative renewal approval.',
    });
  }
  if (/18%|compound|late fee|penalty/.test(lower)) {
    traps.push({
      id: 't2',
      type: 'Excessive Late Fees',
      severity: 'high',
      description: 'Late payment language may impose aggressive financial penalties.',
      clauseRef: 'Payment clause',
      recommendation: 'Negotiate a lower, simple-interest fee with a grace period.',
    });
  }
  if (/terminate|termination/.test(lower) && /provider|company|client/.test(lower)) {
    traps.push({
      id: 't3',
      type: 'Asymmetric Termination',
      severity: 'medium',
      description: 'Termination rights may be unevenly allocated between the parties.',
      clauseRef: 'Termination clause',
      recommendation: 'Make termination rights mutual or reduce the notice burden.',
    });
  }

  const gaps = gapCatalog
    .filter((item) => item.trigger(text))
    .map((item, index) => ({
      id: `g-${index + 1}`,
      title: item.title,
      description: item.description,
      recommendation: item.recommendation,
    }));

  return { traps, gaps };
}

// ═══════════════════════════════════════════════════════
// Build response summary
// ═══════════════════════════════════════════════════════

function buildSummary(clauses, traps, gaps) {
  const highRisk = clauses.filter((c) => c.riskLevel === 'high').length;
  const mediumRisk = clauses.filter((c) => c.riskLevel === 'medium').length;
  const lowRisk = clauses.filter((c) => c.riskLevel === 'low').length;
  const totalRisk = clauses.reduce((sum, c) => sum + c.riskScore, 0);
  const avgRiskScore = clauses.length ? Math.round(totalRisk / clauses.length) : 0;

  return {
    riskScore: avgRiskScore,
    riskCategories: {
      financial: Math.min(100, avgRiskScore + (traps.some((t) => t.type.includes('Fee')) ? 8 : 0)),
      legal: Math.min(100, avgRiskScore + (gaps.length > 0 ? 6 : 0)),
      flexibility: Math.max(0, 100 - avgRiskScore + (traps.some((t) => t.type.includes('Termination')) ? 8 : 0)),
    },
    overview: {
      highRiskClauses: highRisk,
      mediumRiskClauses: mediumRisk,
      lowRiskClauses: lowRisk,
      trapsFound: traps.length,
      gapsFound: gaps.length,
    },
  };
}

// ═══════════════════════════════════════════════════════
// Main controller — analyzeContract
// ═══════════════════════════════════════════════════════

export async function analyzeContract(req, res, next) {
  try {
    const { text, contractText, fileName } = req.body;
    const sourceText = normalizeText(text || contractText);

    if (!sourceText) {
      return res.status(400).json({ message: 'Contract text is required for analysis.' });
    }

    console.log(`\n${'═'.repeat(50)}`);
    console.log(`[LegalEase] Analyzing contract: ${fileName || 'uploaded'}`);
    console.log(`[LegalEase] Text length: ${sourceText.length} chars`);

    // Step 1: Segment into clauses
    const clauseTexts = splitClauses(sourceText).slice(0, 15);
    console.log(`[LegalEase] Segmented into ${clauseTexts.length} clauses`);

    // Step 2: Classify clauses (Legal-BERT → fallback to rules)
    const classifications = await classifyClausesWithFallback(clauseTexts);
    const analysisSource = classifications[0]?.source || 'rules';
    console.log(`[LegalEase] Classification source: ${analysisSource}`);

    // Step 3: Generate explanations (Gemini → fallback to defaults)
    const explanations = await generateExplanationsWithFallback(classifications, clauseTexts);

    // Step 4: Build clause objects for response
    const clauses = clauseTexts.map((clauseText, index) => ({
      id: `c-${index + 1}`,
      type: classifications[index].type,
      riskLevel: classifications[index].riskLevel,
      riskScore: classifications[index].riskScore,
      confidence: classifications[index].confidence || null,
      originalText: clauseText,
      explanations: explanations[index].explanations,
      riskReason: explanations[index].riskReason,
      summary: explanations[index].summary,
      recommendation: explanations[index].recommendation || null,
      source: classifications[index].source,
    }));

    // Step 5: Detect traps and gaps
    const { traps, gaps } = buildTrapsAndGaps(sourceText);

    // Step 6: Build summary
    const summary = buildSummary(clauses, traps, gaps);

    // Step 7: Generate executive summary via LLM (non-blocking, optional)
    let executiveSummary = null;
    try {
      executiveSummary = await generateContractSummary(sourceText, { clauses, traps, gaps });
    } catch {
      // Non-critical — skip if unavailable
    }

    console.log(`[LegalEase] Analysis complete — Risk score: ${summary.riskScore}/100`);
    console.log(`${'═'.repeat(50)}\n`);

    return res.status(200).json({
      contract: {
        fileName: fileName || 'Uploaded contract',
        length: sourceText.length,
        analyzedAt: new Date().toISOString(),
      },
      summary,
      executiveSummary,
      clauses,
      traps,
      gaps,
      recommendations: [
        'Review high-risk clauses first.',
        'Negotiate termination and renewal mechanics.',
        'Add missing protections for data, disputes, and performance.',
      ],
      metadata: {
        classificationModel: analysisSource === 'ai' ? 'Legal-BERT (fine-tuned)' : 'Rule-based fallback',
        explanationModel: explanations[0]?.summary?.includes('unavailable') ? 'Default templates' : 'Gemini 2.0 Flash',
        clausesAnalyzed: clauses.length,
      },
    });
  } catch (error) {
    return next(error);
  }
}