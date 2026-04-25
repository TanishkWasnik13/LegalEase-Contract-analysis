"""
LegalEase — End-to-End Fine-Tuning Pipeline

Runs CUAD preprocessing and then fine-tunes Legal-BERT using the generated CSV.
This gives you a single command for the first training pass.

Usage:
  python run_finetune_pipeline.py
  python run_finetune_pipeline.py --full
  python run_finetune_pipeline.py --dataset-source ledgar
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys


SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROCESS_CUAD_SCRIPT = os.path.join(SCRIPT_DIR, "process_cuad.py")
TRAIN_SCRIPT = os.path.join(SCRIPT_DIR, "train_classifier.py")
DEFAULT_CUAD_CSV = os.path.join(SCRIPT_DIR, "data", "cuad_classification.csv")


def run_command(command: list[str]) -> None:
    print(f"\n$ {' '.join(command)}")
    subprocess.run(command, check=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run LegalEase fine-tuning pipeline")
    parser.add_argument(
        "--dataset-source",
        choices=["cuad-csv", "ledgar"],
        default="cuad-csv",
        help="Dataset source to use for training",
    )
    parser.add_argument("--full", action="store_true", help="Use the full training configuration")
    parser.add_argument(
        "--csv-path",
        default=DEFAULT_CUAD_CSV,
        help="Path to a labeled CSV file when using CUAD-derived data",
    )
    parser.add_argument("--quick", action="store_true", help="Run a fast baseline training profile")
    parser.add_argument("--epochs", type=int, default=None, help="Override number of epochs")
    parser.add_argument("--batch-size", type=int, default=None, help="Override batch size")
    parser.add_argument("--learning-rate", type=float, default=None, help="Override learning rate")
    parser.add_argument("--max-length", type=int, default=None, help="Override max token length")
    parser.add_argument("--train-subset", type=int, default=None, help="Override train subset size")
    parser.add_argument("--val-subset", type=int, default=None, help="Override validation subset size")
    parser.add_argument("--test-subset", type=int, default=None, help="Override test subset size")
    args = parser.parse_args()

    python_executable = sys.executable

    if args.dataset_source == "cuad-csv":
        run_command([python_executable, PROCESS_CUAD_SCRIPT])

    train_command = [python_executable, TRAIN_SCRIPT, "--dataset-source", args.dataset_source]
    if args.dataset_source == "cuad-csv":
        train_command.extend(["--csv-path", args.csv_path])
    if args.full:
        train_command.append("--full")
    if args.quick:
        train_command.append("--quick")
    if args.epochs is not None:
        train_command.extend(["--epochs", str(args.epochs)])
    if args.batch_size is not None:
        train_command.extend(["--batch-size", str(args.batch_size)])
    if args.learning_rate is not None:
        train_command.extend(["--learning-rate", str(args.learning_rate)])
    if args.max_length is not None:
        train_command.extend(["--max-length", str(args.max_length)])
    if args.train_subset is not None:
        train_command.extend(["--train-subset", str(args.train_subset)])
    if args.val_subset is not None:
        train_command.extend(["--val-subset", str(args.val_subset)])
    if args.test_subset is not None:
        train_command.extend(["--test-subset", str(args.test_subset)])

    run_command(train_command)


if __name__ == "__main__":
    main()
