"""
LegalEase — Fine-tune Legal-BERT on LEDGAR for clause classification.

Pipeline:
  1. Download LEDGAR dataset from HuggingFace (via lex_glue benchmark)
  2. Load nlpaueb/legal-bert-base-uncased pretrained encoder
  3. Add a classification head (num_labels = LEDGAR categories)
  4. Fine-tune using HuggingFace Trainer API
  5. Evaluate on held-out test set
  6. Save fine-tuned model + label/risk mappings to ml/models/legal-bert-finetuned/

CPU-optimized: Uses a stratified subset and shorter sequences for
machines without a GPU. Set --full to train on the complete dataset.

Usage:
  python train_classifier.py          # CPU-optimized (~20-30 min)
  python train_classifier.py --full   # Full dataset (needs GPU)
"""

import os
import sys
import json
import time
import argparse
import csv
from collections import Counter
import numpy as np
from datasets import Dataset, DatasetDict, load_dataset
from sklearn.model_selection import train_test_split
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification,
    TrainingArguments,
    Trainer,
    DataCollatorWithPadding,
    EarlyStoppingCallback,
)
from sklearn.metrics import accuracy_score, f1_score
import torch
import torch.nn as nn

# ──────────────────────────────────────────────
# Configuration
# ──────────────────────────────────────────────
MODEL_NAME = "nlpaueb/legal-bert-base-uncased"
DATASET_NAME = "coastalcph/lex_glue"
DATASET_CONFIG = "ledgar"
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models", "legal-bert-finetuned")
SEED = 42

# CPU-optimized defaults
CPU_CONFIG = {
    "max_length": 256,
    "batch_size": 8,
    "gradient_accumulation_steps": 2,
    "epochs": 3,
    "learning_rate": 3e-5,
    "warmup_ratio": 0.1,
    "weight_decay": 0.01,
    "label_smoothing": 0.05,
    "train_subset": 10000,
    "val_subset": 2000,
    "test_subset": 2000,
    "logging_steps": 50,
}

# Full (GPU) config
GPU_CONFIG = {
    "max_length": 512,
    "batch_size": 16,
    "gradient_accumulation_steps": 1,
    "epochs": 3,
    "learning_rate": 2e-5,
    "warmup_ratio": 0.1,
    "weight_decay": 0.01,
    "label_smoothing": 0.0,
    "train_subset": None,  # Use all
    "val_subset": None,
    "test_subset": None,
    "logging_steps": 200,
}


# ──────────────────────────────────────────────
# Risk Mapping — domain knowledge about which
# clause types carry inherent legal risk
# ──────────────────────────────────────────────
HIGH_RISK_KEYWORDS = {
    'terminat', 'indemni', 'warrant', 'liquidat', 'damages',
    'non-compete', 'non-solicit', 'penalt', 'default', 'remed',
    'accelerat', 'liabilit', 'forfeit', 'clawback', 'insurance',
    'arbitrat', 'injunctive', 'consequential',
}

MEDIUM_RISK_KEYWORDS = {
    'assign', 'amend', 'condition', 'covenant', 'represent',
    'complian', 'audit', 'tax', 'intellect', 'data', 'force majeure',
    'confiden', 'restrict', 'exclusiv', 'patent', 'licen',
    'sublicen', 'royalt', 'escrow', 'collateral',
}


def classify_risk(label_name):
    """Assign a risk level and base score to a clause category."""
    lower = label_name.lower()
    for kw in HIGH_RISK_KEYWORDS:
        if kw in lower:
            return {"level": "high", "base_score": 78}
    for kw in MEDIUM_RISK_KEYWORDS:
        if kw in lower:
            return {"level": "medium", "base_score": 52}
    return {"level": "low", "base_score": 25}


def compute_metrics(eval_pred):
    """Compute accuracy and F1 metrics for evaluation."""
    logits, labels = eval_pred
    predictions = np.argmax(logits, axis=-1)
    return {
        "accuracy": accuracy_score(labels, predictions),
        "f1_weighted": f1_score(labels, predictions, average="weighted", zero_division=0),
        "f1_macro": f1_score(labels, predictions, average="macro", zero_division=0),
    }


def subsample_dataset(dataset_split, n, seed=42):
    """Take a stratified random subset of a dataset split when possible."""
    if n is None or n >= len(dataset_split):
        return dataset_split

    if "label" not in dataset_split.column_names:
        return dataset_split.shuffle(seed=seed).select(range(n))

    labels = np.array(dataset_split["label"])
    indices = np.arange(len(dataset_split))

    # Use a stratified sample to preserve class distribution in smaller subsets.
    if len(np.unique(labels)) > 1 and n >= len(np.unique(labels)):
        try:
            sampled_indices, _ = train_test_split(
                indices,
                train_size=n,
                random_state=seed,
                stratify=labels,
            )
            return dataset_split.select(sorted(sampled_indices.tolist()))
        except ValueError:
            pass

    return dataset_split.shuffle(seed=seed).select(range(n))


def compute_class_weights(label_ids, num_labels):
    """Compute inverse-frequency class weights for cross-entropy loss."""
    normalized_ids = [int(label_id) for label_id in label_ids]
    counts = Counter(normalized_ids)
    total = float(len(label_ids))

    if total == 0 or num_labels == 0:
        return None

    weights = []
    for class_id in range(num_labels):
        class_count = counts.get(class_id, 0)
        if class_count == 0:
            # Keep a neutral weight for absent classes to avoid degenerate loss behavior.
            weights.append(1.0)
        else:
            weights.append(total / (num_labels * class_count))

    weights_tensor = torch.tensor(weights, dtype=torch.float)
    if not torch.isfinite(weights_tensor).all():
        return None
    return weights_tensor


class WeightedTrainer(Trainer):
    """Trainer with class-weighted cross-entropy for imbalanced label distributions."""

    def __init__(self, *args, class_weights=None, label_smoothing=0.0, **kwargs):
        super().__init__(*args, **kwargs)
        self.class_weights = class_weights
        self.label_smoothing = label_smoothing

    def compute_loss(self, model, inputs, return_outputs=False, **kwargs):
        labels = inputs.get("labels")
        outputs = model(**{k: v for k, v in inputs.items() if k != "labels"})
        logits = outputs.get("logits")

        if self.class_weights is None:
            loss = outputs.loss
        else:
            loss_fct = nn.CrossEntropyLoss(
                weight=self.class_weights.to(logits.device),
                label_smoothing=self.label_smoothing,
            )
            loss = loss_fct(logits.view(-1, model.config.num_labels), labels.view(-1))

        return (loss, outputs) if return_outputs else loss


def load_local_csv_dataset(csv_path, include_no_answer=False):
    """Load a labeled CSV file and split it into train/validation/test sets."""
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"CSV dataset not found: {csv_path}")

    texts = []
    labels = []
    has_answer = []

    with open(csv_path, "r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        required_columns = {"text", "label"}
        if not reader.fieldnames or not required_columns.issubset(reader.fieldnames):
            raise ValueError(
                f"CSV must contain columns {sorted(required_columns)}; got {reader.fieldnames or []}"
            )

        for row in reader:
            text = (row.get("text") or "").strip()
            label = (row.get("label") or "").strip()
            if not text or not label:
                continue

            texts.append(text)
            labels.append(label)
            row_has_answer = str(row.get("has_answer", "false")).strip().lower() in {"1", "true", "yes", "y"}
            if not include_no_answer and not row_has_answer:
                continue

            has_answer.append(row_has_answer)

    if not texts:
        raise ValueError(f"No usable rows found in CSV dataset: {csv_path}")

    label_names = sorted(set(labels))
    label_to_id = {label: index for index, label in enumerate(label_names)}
    label_ids = [label_to_id[label] for label in labels]

    indices = np.arange(len(texts))
    label_counts = Counter(label_ids)
    stratify_labels = label_ids if len(label_names) > 1 and min(label_counts.values()) >= 3 else None

    train_indices, temp_indices = train_test_split(
        indices,
        test_size=0.2,
        random_state=SEED,
        stratify=stratify_labels,
    )

    temp_label_ids = [label_ids[index] for index in temp_indices]
    temp_counts = Counter(temp_label_ids)
    temp_stratify = temp_label_ids if len(set(temp_label_ids)) > 1 and min(temp_counts.values()) >= 2 else None

    val_indices, test_indices = train_test_split(
        temp_indices,
        test_size=0.5,
        random_state=SEED,
        stratify=temp_stratify,
    )

    def build_split(split_indices):
        return Dataset.from_dict(
            {
                "text": [texts[index] for index in split_indices],
                "label": [label_ids[index] for index in split_indices],
                "has_answer": [has_answer[index] for index in split_indices],
            }
        )

    dataset = DatasetDict(
        {
            "train": build_split(train_indices),
            "validation": build_split(val_indices),
            "test": build_split(test_indices),
        }
    )

    return dataset, label_names


def main():
    parser = argparse.ArgumentParser(description="Fine-tune Legal-BERT")
    parser.add_argument("--full", action="store_true", help="Train on complete dataset (needs GPU)")
    parser.add_argument("--quick", action="store_true", help="Run a fast baseline training profile on CPU")
    parser.add_argument(
        "--dataset-source",
        choices=["ledgar", "cuad-csv"],
        default="ledgar",
        help="Dataset source to use for fine-tuning",
    )
    parser.add_argument(
        "--csv-path",
        default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "cuad_classification.csv"),
        help="Path to a labeled CSV file when using --dataset-source cuad-csv",
    )
    parser.add_argument("--epochs", type=int, default=None, help="Override number of training epochs")
    parser.add_argument("--batch-size", type=int, default=None, help="Override per-device batch size")
    parser.add_argument("--learning-rate", type=float, default=None, help="Override learning rate")
    parser.add_argument("--max-length", type=int, default=None, help="Override tokenizer max sequence length")
    parser.add_argument("--train-subset", type=int, default=None, help="Override train subset size")
    parser.add_argument("--val-subset", type=int, default=None, help="Override validation subset size")
    parser.add_argument("--test-subset", type=int, default=None, help="Override test subset size")
    parser.add_argument(
        "--include-no-answer",
        action="store_true",
        help="Include rows with has_answer=False when using CSV datasets",
    )
    args = parser.parse_args()

    start_time = time.time()
    has_gpu = torch.cuda.is_available()
    config = GPU_CONFIG if (args.full and has_gpu) else CPU_CONFIG
    config = dict(config)

    if args.quick:
        config.update(
            {
                "max_length": 192,
                "batch_size": 8,
                "gradient_accumulation_steps": 1,
                "epochs": 1,
                "label_smoothing": 0.0,
                "train_subset": 2000,
                "val_subset": 500,
                "test_subset": 500,
                "logging_steps": 25,
            }
        )

    if args.epochs is not None:
        config["epochs"] = args.epochs
    if args.batch_size is not None:
        config["batch_size"] = args.batch_size
    if args.learning_rate is not None:
        config["learning_rate"] = args.learning_rate
    if args.max_length is not None:
        config["max_length"] = args.max_length
    if args.train_subset is not None:
        config["train_subset"] = args.train_subset
    if args.val_subset is not None:
        config["val_subset"] = args.val_subset
    if args.test_subset is not None:
        config["test_subset"] = args.test_subset

    print("=" * 64)
    print("  LegalEase — Legal-BERT Fine-Tuning Pipeline")
    print("=" * 64)

    # ── Device detection ──────────────────────────
    device = "cuda" if has_gpu else "cpu"
    mode = "FULL (GPU)" if (args.full and has_gpu) else "OPTIMIZED (CPU)"
    print(f"\n  Mode: {mode}")
    print(f"  Device: {device.upper()}", end="")
    if device == "cuda":
        print(f" — {torch.cuda.get_device_name(0)}")
        print(f"  VRAM: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
    else:
        print()

    # ── Step 1: Load dataset ──────────────────────
    if args.dataset_source == "ledgar":
        print(f"\n[1/7] Loading LEDGAR dataset from HuggingFace...")
        dataset = load_dataset(DATASET_NAME, DATASET_CONFIG, trust_remote_code=True)
        label_names = dataset["train"].features["label"].names
    else:
        print(f"\n[1/7] Loading CUAD-derived CSV dataset...")
        dataset, label_names = load_local_csv_dataset(args.csv_path, include_no_answer=args.include_no_answer)

    print(f"       Full dataset sizes:")
    print(f"         Train:      {len(dataset['train']):>8,} samples")
    print(f"         Validation: {len(dataset['validation']):>8,} samples")
    print(f"         Test:       {len(dataset['test']):>8,} samples")

    num_labels = len(label_names)
    print(f"         Labels:     {num_labels} clause categories")

    # Subsample for CPU training
    train_data = subsample_dataset(dataset["train"], config["train_subset"])
    val_data = subsample_dataset(dataset["validation"], config["val_subset"])
    test_data = subsample_dataset(dataset["test"], config["test_subset"])

    if config["train_subset"]:
        print(f"\n       Using subsets for CPU training:")
        print(f"         Train:      {len(train_data):>8,} samples")
        print(f"         Validation: {len(val_data):>8,} samples")
        print(f"         Test:       {len(test_data):>8,} samples")

    # ── Step 2: Load tokenizer ────────────────────
    print(f"\n[2/7] Loading tokenizer: {MODEL_NAME}")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

    model_max_positions = None
    if hasattr(tokenizer, "model_max_length") and isinstance(tokenizer.model_max_length, int):
        if 0 < tokenizer.model_max_length < 100000:
            model_max_positions = tokenizer.model_max_length

    # ── Step 3: Tokenize ──────────────────────────
    max_len = config["max_length"]
    if model_max_positions is not None and max_len > model_max_positions:
        print(f"\n[Constraint] Requested max_length={max_len} exceeds model limit={model_max_positions}.")
        print("            Auto-adjusting max_length to model-supported limit.")
        max_len = model_max_positions
        config["max_length"] = max_len

    print(f"\n[3/7] Tokenizing dataset (max_length={max_len})...")

    def tokenize_fn(examples):
        return tokenizer(
            examples["text"],
            truncation=True,
            max_length=max_len,
            padding=False,
        )

    subset_dict = DatasetDict({
        "train": train_data,
        "validation": val_data,
        "test": test_data,
    })

    columns_to_remove = [column_name for column_name in subset_dict["train"].column_names if column_name != "label"]

    tokenized = subset_dict.map(
        tokenize_fn,
        batched=True,
        remove_columns=columns_to_remove,
        desc="Tokenizing",
    )
    tokenized.set_format("torch")

    data_collator = DataCollatorWithPadding(tokenizer=tokenizer, return_tensors="pt")

    # ── Step 4: Load model ────────────────────────
    print(f"\n[4/7] Loading pretrained model: {MODEL_NAME}")
    print(f"       Adding classification head with {num_labels} labels...")
    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL_NAME,
        num_labels=num_labels,
    )
    total_params = sum(p.numel() for p in model.parameters())
    trainable_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
    print(f"       Total parameters:     {total_params:>12,}")
    print(f"       Trainable parameters: {trainable_params:>12,}")

    # ── Step 5: Configure training ────────────────
    batch_size = config["batch_size"]
    grad_accum = config["gradient_accumulation_steps"]
    epochs = config["epochs"]
    lr = config["learning_rate"]
    steps_per_epoch = max(1, len(tokenized["train"]) // (batch_size * grad_accum))
    total_steps = steps_per_epoch * epochs
    est_time_per_step = 3.5 if device == "cuda" else 5.0
    est_minutes = (total_steps * est_time_per_step) / 60

    class_weights = compute_class_weights(tokenized["train"]["label"], num_labels)

    print(f"\n[5/7] Configuring training...")
    print(f"       Epochs:        {epochs}")
    print(f"       Batch size:    {batch_size}")
    print(f"       Grad accum:    {grad_accum}")
    print(f"       Learning rate: {lr}")
    print(f"       Max length:    {max_len}")
    print(f"       Steps/epoch:   {steps_per_epoch:,}")
    print(f"       Total steps:   {total_steps:,}")
    print(f"       Est. time:     ~{est_minutes:.0f} min")

    os.makedirs(OUTPUT_DIR, exist_ok=True)

    training_args = TrainingArguments(
        output_dir=OUTPUT_DIR,
        num_train_epochs=epochs,
        per_device_train_batch_size=batch_size,
        per_device_eval_batch_size=batch_size * 2,
        gradient_accumulation_steps=grad_accum,
        learning_rate=lr,
        warmup_ratio=config["warmup_ratio"],
        weight_decay=config["weight_decay"],
        eval_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="f1_weighted",
        greater_is_better=True,
        logging_steps=config["logging_steps"],
        logging_first_step=True,
        seed=SEED,
        fp16=(device == "cuda"),
        report_to="none",
        save_total_limit=2,
        dataloader_num_workers=0,
        use_cpu=(device == "cpu"),
    )

    trainer = WeightedTrainer(
        model=model,
        args=training_args,
        train_dataset=tokenized["train"],
        eval_dataset=tokenized["validation"],
        processing_class=tokenizer,
        data_collator=data_collator,
        compute_metrics=compute_metrics,
        callbacks=[EarlyStoppingCallback(early_stopping_patience=2)],
        class_weights=class_weights,
        label_smoothing=config.get("label_smoothing", 0.0),
    )

    # ── Step 6: Train ─────────────────────────────
    print(f"\n[6/7] Training started...")
    print("-" * 64)
    trainer.train()
    print("-" * 64)

    # ── Step 7: Evaluate & Save ───────────────────
    train_results = trainer.evaluate(tokenized["train"], metric_key_prefix="train")
    print(f"\n[7/7] Evaluating on test set...")
    results = trainer.evaluate(tokenized["test"])
    print(f"       Train Accuracy:   {train_results['train_accuracy'] * 100:.2f}%")
    print(f"       Train F1 (wt'd):  {train_results['train_f1_weighted'] * 100:.2f}%")
    print(f"       Test Accuracy:    {results['eval_accuracy'] * 100:.2f}%")
    print(f"       Test F1 (wt'd):   {results['eval_f1_weighted'] * 100:.2f}%")
    print(f"       Test F1 (macro):  {results['eval_f1_macro'] * 100:.2f}%")

    print(f"\n       Saving model to: {OUTPUT_DIR}")
    trainer.save_model(OUTPUT_DIR)
    tokenizer.save_pretrained(OUTPUT_DIR)

    # Save label mapping
    label_map = {str(i): name for i, name in enumerate(label_names)}
    with open(os.path.join(OUTPUT_DIR, "label_map.json"), "w") as f:
        json.dump(label_map, f, indent=2)
    print(f"       Saved label_map.json ({num_labels} labels)")

    # Save reverse label mapping (name → id)
    reverse_label_map = {name: i for i, name in enumerate(label_names)}
    with open(os.path.join(OUTPUT_DIR, "reverse_label_map.json"), "w") as f:
        json.dump(reverse_label_map, f, indent=2)

    # Build and save risk mapping
    risk_map = {name: classify_risk(name) for name in label_names}
    with open(os.path.join(OUTPUT_DIR, "risk_map.json"), "w") as f:
        json.dump(risk_map, f, indent=2)
    print(f"       Saved risk_map.json")

    # Save training metadata
    elapsed = time.time() - start_time
    metadata = {
        "base_model": MODEL_NAME,
        "dataset": f"{DATASET_NAME}/{DATASET_CONFIG}" if args.dataset_source == "ledgar" else os.path.abspath(args.csv_path),
        "dataset_source": args.dataset_source,
        "num_labels": num_labels,
        "epochs": epochs,
        "batch_size": batch_size,
        "learning_rate": lr,
        "max_length": max_len,
        "device": device,
        "mode": mode,
        "train_samples": len(tokenized["train"]),
        "train_accuracy": train_results.get("train_accuracy"),
        "train_f1_weighted": train_results.get("train_f1_weighted"),
        "test_accuracy": results["eval_accuracy"],
        "test_f1_weighted": results["eval_f1_weighted"],
        "test_f1_macro": results["eval_f1_macro"],
        "training_time_seconds": round(elapsed, 1),
    }
    with open(os.path.join(OUTPUT_DIR, "training_metadata.json"), "w") as f:
        json.dump(metadata, f, indent=2)

    # ── Done ──────────────────────────────────────
    mins, secs = divmod(int(elapsed), 60)
    print(f"\n{'=' * 64}")
    print(f"  Training complete in {mins}m {secs}s")
    print(f"  Model saved to: {OUTPUT_DIR}")
    print(f"  Train Accuracy: {train_results['train_accuracy'] * 100:.2f}%")
    print(f"  Train F1: {train_results['train_f1_weighted'] * 100:.2f}%")
    print(f"  Test Accuracy: {results['eval_accuracy'] * 100:.2f}%")
    print(f"  Test F1: {results['eval_f1_weighted'] * 100:.2f}%")
    print(f"{'=' * 64}")


if __name__ == "__main__":
    main()
