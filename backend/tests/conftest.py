"""
Shared pytest fixtures.

Trains the model on the synthetic DEMO dataset once per test session if no
trained model already exists, so test_analyze.py's "legitimate message" and
"scam-like message" cases have something real to call. This does NOT touch
a model trained on the team's real dataset — it only trains if
models/scam_classifier.joblib is missing.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pytest  # noqa: E402

from app.config import settings  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def ensure_model_trained():
    if not (settings.VECTORIZER_PATH.exists() and settings.CLASSIFIER_PATH.exists()):
        from ml.train import train

        train(settings.DEMO_DATASET_PATH)
    yield
