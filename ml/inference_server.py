"""
LegalEase — ML Inference Server

Flask microservice that serves Legal-BERT predictions.
Your Node.js backend calls this service to classify contract clauses.

Endpoints:
  GET  /health           → Service status
  POST /predict           → Classify clauses  { clauses: [str, ...] }
  POST /extract-pdf       → Extract text from PDF upload

Usage:
  python inference_server.py
  # Runs on http://localhost:5001
"""

import os
import io
import json
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

# Optional PDF support
try:
    import pdfplumber
    HAS_PDFPLUMBER = True
except ImportError:
    HAS_PDFPLUMBER = False

# ──────────────────────────────────────────────
# Configuration
# ──────────────────────────────────────────────
MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models", "legal-bert-finetuned")
PORT = int(os.environ.get("ML_PORT", 5001))
MAX_CLAUSES_PER_REQUEST = 50
MAX_LENGTH = 512

# ──────────────────────────────────────────────
# App setup
# ──────────────────────────────────────────────
app = Flask(__name__)
CORS(app)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger("legalease-ml")

# ──────────────────────────────────────────────
# Global model state
# ──────────────────────────────────────────────
tokenizer = None
model = None
label_map = None
risk_map = None
device = None


def load_model():
    """Load the fine-tuned Legal-BERT model and mappings."""
    global tokenizer, model, label_map, risk_map, device

    if not os.path.exists(MODEL_DIR):
        logger.error(f"Model directory not found: {MODEL_DIR}")
        logger.error("Run 'python train_classifier.py' first to train the model.")
        raise FileNotFoundError(f"Model not found at {MODEL_DIR}")

    device = "cuda" if torch.cuda.is_available() else "cpu"
    logger.info(f"Loading model on {device.upper()}...")

    tokenizer = AutoTokenizer.from_pretrained(MODEL_DIR)
    model = AutoModelForSequenceClassification.from_pretrained(MODEL_DIR)
    model.to(device)
    model.eval()

    label_map_path = os.path.join(MODEL_DIR, "label_map.json")
    risk_map_path = os.path.join(MODEL_DIR, "risk_map.json")

    with open(label_map_path, "r") as f:
        label_map = json.load(f)

    with open(risk_map_path, "r") as f:
        risk_map = json.load(f)

    logger.info(f"Model loaded successfully — {len(label_map)} labels, device={device}")


# ──────────────────────────────────────────────
# Endpoints
# ──────────────────────────────────────────────

@app.route("/health", methods=["GET"])
def health():
    """Health check for the ML service."""
    return jsonify({
        "status": "ok",
        "model_loaded": model is not None,
        "device": device,
        "labels": len(label_map) if label_map else 0,
    })


@app.route("/predict", methods=["POST"])
def predict():
    """
    Classify contract clauses using the fine-tuned Legal-BERT model.

    Request body:
      { "clauses": ["clause text 1", "clause text 2", ...] }

    Response:
      {
        "predictions": [
          {
            "label": "Terminations",
            "confidence": 0.9412,
            "risk_level": "high",
            "risk_score": 82
          },
          ...
        ]
      }
    """
    if model is None:
        return jsonify({"error": "Model not loaded"}), 503

    data = request.get_json(silent=True)
    if not data or "clauses" not in data:
        return jsonify({"error": "Request body must contain 'clauses' array"}), 400

    clauses = data["clauses"]
    if not isinstance(clauses, list) or len(clauses) == 0:
        return jsonify({"error": "'clauses' must be a non-empty array of strings"}), 400

    if len(clauses) > MAX_CLAUSES_PER_REQUEST:
        return jsonify({
            "error": f"Too many clauses. Max {MAX_CLAUSES_PER_REQUEST} per request."
        }), 400

    predictions = []

    for clause_text in clauses:
        if not isinstance(clause_text, str) or not clause_text.strip():
            predictions.append({
                "label": "Unknown",
                "confidence": 0.0,
                "risk_level": "low",
                "risk_score": 0,
            })
            continue

        try:
            inputs = tokenizer(
                clause_text,
                truncation=True,
                max_length=MAX_LENGTH,
                return_tensors="pt",
                padding=True,
            ).to(device)

            with torch.no_grad():
                outputs = model(**inputs)
                probs = torch.softmax(outputs.logits, dim=-1)
                confidence, pred_idx = torch.max(probs, dim=-1)

            label = label_map.get(str(pred_idx.item()), "Unknown")
            conf = round(confidence.item(), 4)

            # Look up risk info for this label
            risk_info = risk_map.get(label, {"level": "medium", "base_score": 50})

            # Scale risk score by confidence (higher confidence → stronger signal)
            risk_score = min(100, int(risk_info["base_score"] * (0.6 + conf * 0.4)))

            predictions.append({
                "label": label,
                "confidence": conf,
                "risk_level": risk_info["level"],
                "risk_score": risk_score,
            })

        except Exception as e:
            logger.error(f"Prediction error: {e}")
            predictions.append({
                "label": "Error",
                "confidence": 0.0,
                "risk_level": "medium",
                "risk_score": 50,
            })

    logger.info(f"Classified {len(predictions)} clauses")
    return jsonify({"predictions": predictions})


@app.route("/extract-pdf", methods=["POST"])
def extract_pdf():
    """
    Extract text from an uploaded PDF file.

    Request: multipart/form-data with a 'file' field
    Response: { "text": "...", "pages": 12 }
    """
    if not HAS_PDFPLUMBER:
        return jsonify({"error": "pdfplumber not installed"}), 503

    if "file" not in request.files:
        return jsonify({"error": "No file provided. Use 'file' field."}), 400

    uploaded = request.files["file"]

    try:
        pdf_bytes = uploaded.read()
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            pages_count = len(pdf.pages)
            text_parts = []
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)

        full_text = "\n\n".join(text_parts).strip()
        logger.info(f"Extracted {len(full_text)} chars from {pages_count} pages")

        return jsonify({
            "text": full_text,
            "pages": pages_count,
            "characters": len(full_text),
        })

    except Exception as e:
        logger.error(f"PDF extraction error: {e}")
        return jsonify({"error": f"Failed to extract PDF: {str(e)}"}), 500


@app.route("/batch-analyze", methods=["POST"])
def batch_analyze():
    """
    Combined endpoint: segment text into clauses automatically,
    then classify each one. Useful for analyzing a full contract.

    Request body:
      { "text": "Full contract text..." }

    Response:
      {
        "clauses": [
          { "text": "...", "label": "...", "confidence": ..., ... },
          ...
        ]
      }
    """
    if model is None:
        return jsonify({"error": "Model not loaded"}), 503

    data = request.get_json(silent=True)
    if not data or "text" not in data:
        return jsonify({"error": "Request body must contain 'text'"}), 400

    text = data["text"].strip()
    if not text:
        return jsonify({"error": "Text cannot be empty"}), 400

    # Simple clause segmentation (split on double newlines or numbered sections)
    import re
    segments = re.split(r'\n{2,}|\n(?=\d+\.\s|[A-Z][A-Z\s]{4,}:)', text)
    segments = [s.strip() for s in segments if s.strip() and len(s.strip()) > 20]

    if not segments:
        # Fallback: split on sentence boundaries
        segments = re.split(r'(?<=[.?!])\s+(?=[A-Z\d])', text)
        segments = [s.strip() for s in segments if s.strip() and len(s.strip()) > 20]

    # Classify each segment
    results = []
    for seg in segments[:30]:  # Cap at 30 clauses
        inputs = tokenizer(
            seg,
            truncation=True,
            max_length=MAX_LENGTH,
            return_tensors="pt",
            padding=True,
        ).to(device)

        with torch.no_grad():
            outputs = model(**inputs)
            probs = torch.softmax(outputs.logits, dim=-1)
            confidence, pred_idx = torch.max(probs, dim=-1)

        label = label_map.get(str(pred_idx.item()), "Unknown")
        conf = round(confidence.item(), 4)
        risk_info = risk_map.get(label, {"level": "medium", "base_score": 50})
        risk_score = min(100, int(risk_info["base_score"] * (0.6 + conf * 0.4)))

        results.append({
            "text": seg,
            "label": label,
            "confidence": conf,
            "risk_level": risk_info["level"],
            "risk_score": risk_score,
        })

    logger.info(f"Batch-analyzed {len(results)} clauses from full text")
    return jsonify({"clauses": results})


# ──────────────────────────────────────────────
# Startup
# ──────────────────────────────────────────────
if __name__ == "__main__":
    try:
        load_model()
        logger.info(f"Starting LegalEase ML server on port {PORT}")
        app.run(host="0.0.0.0", port=PORT, debug=False)
    except FileNotFoundError:
        logger.error("Cannot start server without a trained model.")
        logger.error("Run: python train_classifier.py")
        exit(1)
