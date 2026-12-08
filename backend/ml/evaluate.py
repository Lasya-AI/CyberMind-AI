"""
Re-evaluate the currently saved model against a given dataset, without
retraining. Useful for checking the saved model against a fresh test file,
or for regenerating the metrics JSON if it was lost.

Usage (from inside backend/):

    python -m ml.evaluate --dataset data/demo/demo_dataset.csv

Note: this evaluates on the FULL file passed in, since it's meant for a
held-out test file that was never used in training. If you pass the same
file used for training, the numbers will be optimistic — use train.py's
built-in train/test split for a fair evaluation of a freshly trained model.
"""

import argparse
import json
import sys
from pathlib import Path

import joblib
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import settings  # noqa: E402
from app.services.nlp_service import preprocess_for_model  # noqa: E402
from ml.train import load_dataset  # noqa: E402


def evaluate(dataset_path: Path) -> dict:
    if not settings.VECTORIZER_PATH.exists() or not settings.CLASSIFIER_PATH.exists():
        raise FileNotFoundError(
            "No trained model found. Run `python -m ml.train` first."
        )

    vectorizer = joblib.load(settings.VECTORIZER_PATH)
    classifier = joblib.load(settings.CLASSIFIER_PATH)

    df = load_dataset(dataset_path)
    df["cleaned_message"] = df["message"].apply(preprocess_for_model)

    X = vectorizer.transform(df["cleaned_message"])
    y_true = df["label"]
    y_pred = classifier.predict(X)

    labels = sorted(classifier.classes_.tolist())
    metrics = {
        "dataset_path": str(dataset_path),
        "row_count": len(df),
        "accuracy": accuracy_score(y_true, y_pred),
        "precision": precision_score(y_true, y_pred, pos_label="scam"),
        "recall": recall_score(y_true, y_pred, pos_label="scam"),
        "f1_score": f1_score(y_true, y_pred, pos_label="scam"),
        "confusion_matrix": {
            "labels": labels,
            "matrix": confusion_matrix(y_true, y_pred, labels=labels).tolist(),
        },
    }

    print(json.dumps(metrics, indent=2))
    return metrics


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate the saved CyberMind AI model.")
    parser.add_argument("--dataset", type=str, required=True, help="Path to a labeled CSV to evaluate against.")
    args = parser.parse_args()
    evaluate(Path(args.dataset))


if __name__ == "__main__":
    main()
