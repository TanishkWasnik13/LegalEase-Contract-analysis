"""
LegalEase — CUAD Dataset Processor

Transforms the raw CUADv1.json (QA format) into a classification-ready
CSV that can supplement LEDGAR training data or be used for evaluation.

The CUAD dataset is in SQuAD-style QA format:
  { context, question, answers: { text: [...], answer_start: [...] } }

We convert this to:
  clause_text, label, has_answer

Where "label" is derived from the CUAD question category (e.g.,
"Highlight the parts that discuss Termination For Convenience" → "Termination")

Usage:
  python process_cuad.py
  # Creates ml/data/cuad_classification.csv

Optional:
    python process_cuad.py --include-negative-no-answer
    # Adds has_answer=False rows under a single negative label
"""

import os
import json
import csv
import re
import argparse

# ──────────────────────────────────────────────
# CUAD question → clause label mapping
# ──────────────────────────────────────────────
CUAD_LABEL_MAP = {
    "document name": None,  # Skip metadata questions
    "parties": "Parties",
    "agreement date": "Agreement Date",
    "effective date": "Effective Date",
    "expiration date": "Expiration Date",
    "renewal term": "Renewal",
    "notice period to terminate renewal": "Termination Notice",
    "governing law": "Governing Law",
    "most favored nation": "Most Favored Nation",
    "non-compete": "Non-Compete",
    "exclusivity": "Exclusivity",
    "no-solicit of customers": "Non-Solicitation",
    "competitive restriction exception": "Competition Exception",
    "no-solicit of employees": "Non-Solicitation",
    "non-disparagement": "Non-Disparagement",
    "termination for convenience": "Termination",
    "rofr/rofo/rofn": "Right of First Refusal",
    "change of control": "Change of Control",
    "anti-assignment": "Assignment Restriction",
    "revenue/profit sharing": "Revenue Sharing",
    "price restrictions": "Pricing",
    "minimum commitment": "Minimum Commitment",
    "volume restriction": "Volume Restriction",
    "ip ownership assignment": "IP Ownership",
    "joint ip ownership": "IP Ownership",
    "license grant": "License",
    "non-transferable license": "License",
    "affiliate license-licensor": "License",
    "affiliate license-licensee": "License",
    "unlimited/all-you-can-eat-license": "License",
    "irrevocable or perpetual license": "License",
    "source code escrow": "Escrow",
    "post-termination services": "Post-Termination",
    "audit rights": "Audit",
    "uncapped liability": "Liability",
    "cap on liability": "Liability Cap",
    "liquidated damages": "Liquidated Damages",
    "warranty duration": "Warranty",
    "insurance": "Insurance",
    "covenant not to sue": "Covenant Not to Sue",
    "third party beneficiary": "Third Party Rights",
}


def normalize_question(question):
    """Extract the category from a CUAD question string."""
    # CUAD questions are like: "Highlight the parts (if any) related to ..."
    q_lower = question.lower().strip()

    # Try direct matching against known patterns
    for key, label in CUAD_LABEL_MAP.items():
        if key in q_lower:
            return label

    # Fallback: extract from "related to X" pattern
    match = re.search(r"related to\s+[\"']?(.+?)[\"']?\s*[.?]?\s*$", q_lower)
    if match:
        return match.group(1).strip().title()

    return "General"


def main():
    parser = argparse.ArgumentParser(description="Process CUAD QA data into clause classification CSV")
    parser.add_argument(
        "--include-negative-no-answer",
        action="store_true",
        help="Include no-answer examples with a shared negative label",
    )
    parser.add_argument(
        "--negative-label",
        default="No Clause",
        help="Label to use for has_answer=False examples when negatives are included",
    )
    args = parser.parse_args()

    script_dir = os.path.dirname(os.path.abspath(__file__))
    cuad_path = os.path.join(script_dir, "CUADv1.json")
    output_dir = os.path.join(script_dir, "data")
    output_path = os.path.join(output_dir, "cuad_classification.csv")

    if not os.path.exists(cuad_path):
        print(f"ERROR: CUADv1.json not found at {cuad_path}")
        print("Make sure the CUAD dataset is in the ml/ directory.")
        return

    print("=" * 60)
    print("  LegalEase — CUAD Dataset Processor")
    print("=" * 60)

    print(f"\nLoading {cuad_path}...")
    with open(cuad_path, "r", encoding="utf-8") as f:
        cuad = json.load(f)

    data_entries = cuad.get("data", [])
    print(f"Found {len(data_entries)} contract groups")

    os.makedirs(output_dir, exist_ok=True)

    rows = []
    dedupe_keys = set()
    labels_seen = {}
    positive_count = 0
    negative_count = 0

    for entry in data_entries:
        for para in entry.get("paragraphs", []):
            context = para.get("context", "").strip()
            if not context or len(context) < 30:
                continue

            for qa in para.get("qas", []):
                question = qa.get("question", "")
                answers = qa.get("answers", [])
                is_impossible = qa.get("is_impossible", len(answers) == 0)

                label = normalize_question(question)
                if label is None:
                    continue

                labels_seen[label] = labels_seen.get(label, 0) + 1

                if not is_impossible and answers:
                    # Positive example: use the answer text as the clause
                    for ans in answers:
                        ans_text = ans.get("text", "").strip()
                        if ans_text and len(ans_text) > 10:
                            cleaned_text = " ".join(ans_text.split())
                            key = (cleaned_text.lower(), label, True)
                            if key in dedupe_keys:
                                continue

                            dedupe_keys.add(key)
                            rows.append({
                                "text": cleaned_text,
                                "label": label,
                                "has_answer": True,
                            })
                            positive_count += 1
                elif args.include_negative_no_answer:
                    # Keep optional negatives, but map all to one label so they do not
                    # create contradictory supervision across many clause categories.
                    snippet = " ".join(context[:500].split())
                    if len(snippet) > 20:
                        neg_label = args.negative_label.strip() or "No Clause"
                        key = (snippet.lower(), neg_label, False)
                        if key in dedupe_keys:
                            continue

                        dedupe_keys.add(key)
                        rows.append({
                            "text": snippet,
                            "label": neg_label,
                            "has_answer": False,
                        })
                        labels_seen[neg_label] = labels_seen.get(neg_label, 0) + 1
                        negative_count += 1

    # Write CSV
    with open(output_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["text", "label", "has_answer"])
        writer.writeheader()
        for row in rows:
            writer.writerow(row)

    print(f"\nProcessing complete!")
    print(f"  Total rows:     {len(rows):>8,}")
    print(f"  Positive (has answer): {positive_count:>8,}")
    print(f"  Negative (no answer):  {negative_count:>8,}")
    print(f"  Unique labels:  {len(labels_seen):>8}")
    print(f"\n  Labels found:")
    for label, count in sorted(labels_seen.items(), key=lambda x: -x[1]):
        print(f"    {label:<30} {count:>6}")
    print(f"\n  Output: {output_path}")


if __name__ == "__main__":
    main()
