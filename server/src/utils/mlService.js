/**
 * LegalEase — ML Microservice Client
 *
 * Calls the Python ML inference server to classify contract clauses
 * using the fine-tuned Legal-BERT model.
 *
 * Falls back gracefully if the ML service is unavailable.
 */

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';
const REQUEST_TIMEOUT_MS = 15_000;

/**
 * Check if the ML service is running and the model is loaded.
 * @returns {Promise<boolean>}
 */
export async function checkMLHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(`${ML_SERVICE_URL}/health`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) return false;
    const data = await response.json();
    return data.status === 'ok' && data.model_loaded === true;
  } catch {
    return false;
  }
}

/**
 * Classify an array of clause texts using Legal-BERT.
 *
 * @param {string[]} clauses - Array of clause text strings
 * @returns {Promise<Array|null>} Array of predictions or null if unavailable
 *
 * Each prediction:
 *   { label: string, confidence: number, risk_level: string, risk_score: number }
 */
export async function classifyClauses(clauses) {
  if (!clauses || clauses.length === 0) return null;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const response = await fetch(`${ML_SERVICE_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clauses }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.error(`ML service returned ${response.status}`);
      return null;
    }

    const data = await response.json();
    return data.predictions || null;
  } catch (error) {
    console.error('ML service unavailable — falling back to rules:', error.message);
    return null;
  }
}

/**
 * Send full contract text to the ML service for batch analysis.
 * The ML service handles clause segmentation + classification.
 *
 * @param {string} text - Full contract text
 * @returns {Promise<Array|null>} Array of { text, label, confidence, risk_level, risk_score }
 */
export async function batchAnalyze(text) {
  if (!text) return null;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const response = await fetch(`${ML_SERVICE_URL}/batch-analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) return null;

    const data = await response.json();
    return data.clauses || null;
  } catch (error) {
    console.error('ML batch analysis unavailable:', error.message);
    return null;
  }
}
