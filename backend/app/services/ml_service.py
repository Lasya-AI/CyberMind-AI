"""
ML prediction service.

Loads the TF-IDF vectorizer + Logistic Regression classifier saved by
ml/train.py and exposes a single predict() function used by the /analyze
route.

IMPORTANT (per project requirements): if no trained model files exist yet,
this service does NOT fall back to a fake or random prediction. It raises
ModelNotTrainedError, which the route layer turns into a clear HTTP 503 so
the frontend can show an honest "model not trained yet" state instead of a
confident-looking but meaningless result.
"""

import threading

import joblib

from app.config import settings
from app.services.nlp_service import preprocess_for_model


class ModelNotTrainedError(RuntimeError):
    """Raised when a prediction is requested but no trained model exists yet."""


class MLService:
    """
    Thin, thread-safe wrapper around the saved scikit-learn artifacts.

    Loading is lazy (on first predict() call) and cached, so importing this
    module never fails just because the model hasn't been trained yet —
    only calling predict() before training does.
    """

    def __init__(self) -> None:
        self._vectorizer = None
        self._classifier = None
        self._lock = threading.Lock()

    def is_trained(self) -> bool:
        return settings.VECTORIZER_PATH.exists() and settings.CLASSIFIER_PATH.exists()

    def _load(self) -> None:
        if self._vectorizer is not None and self._classifier is not None:
            return

        with self._lock:
            # Re-check inside the lock in case another thread loaded while
            # this one was waiting.
            if self._vectorizer is not None and self._classifier is not None:
                return

            if not self.is_trained():
                raise ModelNotTrainedError(
                    "No trained model found. Run `python -m ml.train` from the "
                    "backend/ directory first (see backend/README.md)."
                )

            try:
                self._vectorizer = joblib.load(settings.VECTORIZER_PATH)
                self._classifier = joblib.load(settings.CLASSIFIER_PATH)
            except Exception as error:  # corrupted or version-incompatible files
                self._vectorizer = None
                self._classifier = None
                raise ModelNotTrainedError(
                    "Saved model files could not be loaded (corrupted or made with a "
                    "different scikit-learn version). Retrain with `python -m ml.train`."
                ) from error

    def predict(self, raw_text: str) -> dict:
        """
        Predict whether `raw_text` is a scam.

        Returns:
            {
              "label": "scam" | "legitimate",
              "scam_probability": float in [0, 1],
              "confidence": float in [0, 1],   # probability of the predicted class
            }
        """
        self._load()

        cleaned = preprocess_for_model(raw_text)
        features = self._vectorizer.transform([cleaned])

        # classes_ order is learned from the training labels; look up the
        # index of "scam" rather than assuming position 1, so this keeps
        # working even if scikit-learn orders classes differently.
        classes = list(self._classifier.classes_)
        probabilities = self._classifier.predict_proba(features)[0]
        scam_index = classes.index("scam") if "scam" in classes else 1

        scam_probability = float(probabilities[scam_index])
        predicted_label = "scam" if scam_probability >= 0.5 else "legitimate"
        confidence = float(max(probabilities))

        return {
            "label": predicted_label,
            "scam_probability": scam_probability,
            "confidence": confidence,
        }


    def model_info(self) -> dict:
        """Describe the model for GET /model-info. Never invents metrics:
        they are read from the JSON file written by ml/train.py, if present."""
        import json

        metrics = None
        if settings.METRICS_PATH.exists():
            try:
                metrics = json.loads(settings.METRICS_PATH.read_text(encoding="utf-8"))
            except (OSError, ValueError):
                metrics = None

        return {
            "model_trained": self.is_trained(),
            "model_type": "LogisticRegression (scikit-learn)",
            "vectorizer": "TfidfVectorizer, unigrams + bigrams",
            "classes": ["legitimate", "scam"],
            "trained_on_demo_data": metrics.get("is_demo_data") if metrics else None,
            "metrics": metrics,
        }


# Single shared instance used by the route layer — the model files are
# read-only after training, so sharing one loaded copy across requests is
# safe and avoids re-loading joblib files on every call.
ml_service = MLService()
