"""
Training pipeline for the CyberMind AI scam classifier.

Usage (from inside backend/, with the virtual environment activated):

    python -m ml.train
    python -m ml.train --dataset data/raw/final_dataset.csv
    python -m ml.train --dataset data/demo/demo_dataset.csv   # DEMO DATA only

By default this trains on the DEMO dataset (data/demo/demo_dataset.csv) so
the pipeline can be verified end-to-end before the team's real dataset
exists. That dataset is synthetic and clearly documented as such in
data/demo/README.md — DO NOT report metrics from it as real model
performance in the project report. Once the real dataset is ready, pass
--dataset pointing at it instead.

Expected CSV columns: message, label, category, language, source
  - message : the raw text (required)
  - label   : "legitimate" or "scam" (required) — this is the binary target
  - category, language, source : kept for future multi-class work; not
    used by this binary training script yet.

Steps (per project requirements):
  1. Load CSV, validate required columns.
  2. Clean text (via the SAME nlp_service used at prediction time).
  3. Stratified train/test split BEFORE any vectorizer fitting, to avoid
     data leakage — the vectorizer's vocabulary must never see test data.
  4. Fit TfidfVectorizer on the TRAIN split only.
  5. Train LogisticRegression on the TRAIN split.
  6. Evaluate on the held-out TEST split: accuracy, precision, recall,
     F1, and confusion matrix.
  7. Save the vectorizer, classifier, and evaluation metrics to disk.
"""

import argparse
import json
import sys
from pathlib import Path

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split

# Allow running as `python -m ml.train` or `python ml/train.py` from backend/.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import settings  # noqa: E402
from app.services.nlp_service import preprocess_for_model  # noqa: E402

REQUIRED_COLUMNS = {"message", "label", "category", "language", "source"}
VALID_LABELS = {"legitimate", "scam"}
RANDOM_STATE = 42


def load_dataset(path: Path) -> pd.DataFrame:
    if not path.exists():
        raise FileNotFoundError(
            f"Dataset not found at {path}. Pass --dataset with a valid CSV path."
        )

    df = pd.read_csv(path)

    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        raise ValueError(
            f"Dataset at {path} is missing required column(s): {sorted(missing)}. "
            f"Expected columns: {sorted(REQUIRED_COLUMNS)}"
        )

    df = df.dropna(subset=["message", "label"]).copy()
    df["message"] = df["message"].astype(str)
    df["label"] = df["label"].astype(str).str.strip().str.lower()

    invalid_labels = set(df["label"].unique()) - VALID_LABELS
    if invalid_labels:
        raise ValueError(
            f"Dataset contains unexpected label value(s): {sorted(invalid_labels)}. "
            f"Only {sorted(VALID_LABELS)} are supported by this binary classifier."
        )

    # Drop blank messages and exact duplicates (duplicates across the
    # train/test split would leak and inflate the test metrics).
    df = df[df["message"].str.strip() != ""]
    before = len(df)
    df = df.drop_duplicates(subset="message").copy()
    if len(df) < before:
        print(f"Removed {before - len(df)} duplicate message(s).")

    if df.empty:
        raise ValueError(f"Dataset at {path} has no usable rows after cleaning.")

    return df


def train(dataset_path: Path) -> dict:
    print(f"Loading dataset: {dataset_path}")
    df = load_dataset(dataset_path)
    print(f"Loaded {len(df)} rows ({df['label'].value_counts().to_dict()})")

    df["cleaned_message"] = df["message"].apply(preprocess_for_model)

    # Split BEFORE fitting anything — the vectorizer must never see the
    # test set's vocabulary, or the reported metrics would be optimistic
    # and misleading (data leakage).
    X_train, X_test, y_train, y_test = train_test_split(
        df["cleaned_message"],
        df["label"],
        test_size=0.2,
        random_state=RANDOM_STATE,
        stratify=df["label"],
    )
    print(f"Train size: {len(X_train)}  |  Test size: {len(X_test)}")

    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),   # unigrams + bigrams, per project spec
        min_df=1,
        max_df=0.95,
        sublinear_tf=True,
    )
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)  # transform only — no fitting on test data

    classifier = LogisticRegression(
        max_iter=1000,
        random_state=RANDOM_STATE,
        class_weight="balanced",  # guards against class imbalance in real data
    )
    classifier.fit(X_train_vec, y_train)

    predictions = classifier.predict(X_test_vec)

    metrics = {
        "dataset_path": str(dataset_path),
        "dataset_row_count": len(df),
        "train_size": len(X_train),
        "test_size": len(X_test),
        "accuracy": accuracy_score(y_test, predictions),
        "precision": precision_score(y_test, predictions, pos_label="scam"),
        "recall": recall_score(y_test, predictions, pos_label="scam"),
        "f1_score": f1_score(y_test, predictions, pos_label="scam"),
        "confusion_matrix": {
            "labels": sorted(classifier.classes_.tolist()),
            "matrix": confusion_matrix(
                y_test, predictions, labels=sorted(classifier.classes_.tolist())
            ).tolist(),
        },
        "is_demo_data": "demo" in str(dataset_path),
    }

    print("\n--- Evaluation (held-out test set) ---")
    print(f"Accuracy : {metrics['accuracy']:.3f}")
    print(f"Precision: {metrics['precision']:.3f}  (positive class = 'scam')")
    print(f"Recall   : {metrics['recall']:.3f}  (positive class = 'scam')")
    print(f"F1 score : {metrics['f1_score']:.3f}")
    print(f"Confusion matrix (labels {metrics['confusion_matrix']['labels']}):")
    for row in metrics["confusion_matrix"]["matrix"]:
        print(f"  {row}")
    if metrics["is_demo_data"]:
        print(
            "\nWARNING: trained on DEMO data (see data/demo/README.md). "
            "These metrics are NOT representative of real-world performance."
        )

    settings.MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(vectorizer, settings.VECTORIZER_PATH)
    joblib.dump(classifier, settings.CLASSIFIER_PATH)

    with open(settings.METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print(f"\nSaved vectorizer -> {settings.VECTORIZER_PATH}")
    print(f"Saved classifier -> {settings.CLASSIFIER_PATH}")
    print(f"Saved metrics     -> {settings.METRICS_PATH}")

    return metrics


def main() -> None:
    parser = argparse.ArgumentParser(description="Train the CyberMind AI scam classifier.")
    parser.add_argument(
        "--dataset",
        type=str,
        default=str(settings.DEMO_DATASET_PATH),
        help="Path to a CSV with columns: message,label,category,language,source. "
        "Defaults to the synthetic demo dataset.",
    )
    args = parser.parse_args()
    train(Path(args.dataset))


if __name__ == "__main__":
    main()
