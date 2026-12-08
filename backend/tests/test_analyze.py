"""Tests for POST /api/v1/analyze/text."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402
from app.services import ml_service as ml_service_module  # noqa: E402

client = TestClient(app)

ENDPOINT = "/api/v1/analyze/text"

SCAM_LIKE_MESSAGE = (
    "Dear Customer, your account will be suspended in 24 hours due to incomplete KYC. "
    "Click http://bit.ly/kyc-verify-now and enter your net banking PIN immediately."
)

LEGITIMATE_MESSAGE = (
    "Your order has been shipped and is expected to arrive on Thursday. "
    "Track your package anytime from the Orders section of the app."
)


def test_legitimate_message_returns_low_risk():
    response = client.post(ENDPOINT, json={"text": LEGITIMATE_MESSAGE})
    assert response.status_code == 200

    body = response.json()
    assert body["verdict"] in {"likely_safe", "suspicious"}
    assert 0 <= body["risk_score"] <= 100
    assert body["risk_level"] in {"low", "medium", "high", "critical"}
    assert "disclaimer" in body


def test_scam_like_message_returns_elevated_risk():
    response = client.post(ENDPOINT, json={"text": SCAM_LIKE_MESSAGE})
    assert response.status_code == 200

    body = response.json()
    assert body["verdict"] in {"suspicious", "scam"}
    assert body["risk_score"] > 40
    assert len(body["indicators"]) > 0
    # OTP/credential/link patterns should be picked up on this message.
    indicator_names = {indicator["name"] for indicator in body["indicators"]}
    assert indicator_names & {"credential_request", "suspicious_link", "financial_context"}


def test_empty_message_is_rejected():
    response = client.post(ENDPOINT, json={"text": ""})
    assert response.status_code == 422


def test_whitespace_only_message_is_rejected():
    response = client.post(ENDPOINT, json={"text": "   \n\t  "})
    assert response.status_code == 422


def test_oversized_message_is_rejected():
    oversized_text = "a" * 10_001  # MAX_TEXT_LENGTH is 10,000
    response = client.post(ENDPOINT, json={"text": oversized_text})
    assert response.status_code == 422


def test_missing_text_field_is_rejected():
    response = client.post(ENDPOINT, json={})
    assert response.status_code == 422


def test_returns_503_when_model_not_trained(monkeypatch):
    """
    Simulates a backend that hasn't been trained yet. Patches the shared
    ml_service instance's predict() to raise ModelNotTrainedError, the same
    way it would behave with no model files on disk, without actually
    deleting the trained model used by the other tests in this file.
    """

    def raise_not_trained(self, raw_text: str):
        raise ml_service_module.ModelNotTrainedError(
            "No trained model found. Run `python -m ml.train` from the backend/ directory first."
        )

    monkeypatch.setattr(ml_service_module.MLService, "predict", raise_not_trained)

    response = client.post(ENDPOINT, json={"text": LEGITIMATE_MESSAGE})
    assert response.status_code == 503
    assert "model" in response.json()["detail"].lower()


# ---------------------------------------------------------------------------
# Simplified endpoint: POST /api/v1/analyze  ({"message": ...})
# ---------------------------------------------------------------------------
SIMPLE_ENDPOINT = "/api/v1/analyze"


def test_simple_endpoint_output_structure():
    response = client.post(SIMPLE_ENDPOINT, json={"message": SCAM_LIKE_MESSAGE})
    assert response.status_code == 200
    body = response.json()
    for key in ("prediction", "risk_score", "risk_level", "category", "indicators",
                "explanation", "recommendations", "disclaimer", "model_version"):
        assert key in body
    assert body["prediction"] in {"legitimate", "suspicious", "scam"}
    assert body["risk_level"] in {"LOW", "MEDIUM", "HIGH"}
    for indicator in body["indicators"]:
        assert indicator["name"] and indicator["description"]


def test_simple_endpoint_scam_is_elevated_and_safe_is_lower():
    scam = client.post(SIMPLE_ENDPOINT, json={"message": SCAM_LIKE_MESSAGE}).json()
    safe = client.post(SIMPLE_ENDPOINT, json={"message": LEGITIMATE_MESSAGE}).json()
    assert scam["risk_score"] > safe["risk_score"]


def test_very_short_message_is_handled():
    response = client.post(SIMPLE_ENDPOINT, json={"message": "hi"})
    assert response.status_code == 200
    assert 0 <= response.json()["risk_score"] <= 100


def test_simple_endpoint_rejects_invalid_payloads():
    assert client.post(SIMPLE_ENDPOINT, json={"message": ""}).status_code == 422
    assert client.post(SIMPLE_ENDPOINT, json={"message": "   "}).status_code == 422
    assert client.post(SIMPLE_ENDPOINT, json={"text": "wrong field name"}).status_code == 422
    assert client.post(SIMPLE_ENDPOINT, json={"message": 12345}).status_code == 422
    assert client.post(SIMPLE_ENDPOINT, content="not json", headers={"Content-Type": "application/json"}).status_code == 422
    assert client.post(SIMPLE_ENDPOINT, json={"message": "a" * 10_001}).status_code == 422


def test_simple_endpoint_returns_503_when_model_not_trained(monkeypatch):
    def raise_not_trained(self, raw_text: str):
        raise ml_service_module.ModelNotTrainedError("No trained model found.")

    monkeypatch.setattr(ml_service_module.MLService, "predict", raise_not_trained)
    response = client.post(SIMPLE_ENDPOINT, json={"message": LEGITIMATE_MESSAGE})
    assert response.status_code == 503


def test_model_files_missing_reports_not_trained(monkeypatch, tmp_path):
    """is_trained() must be False when the model files do not exist."""
    from app.config import settings

    monkeypatch.setattr(settings, "VECTORIZER_PATH", tmp_path / "missing_vectorizer.joblib")
    monkeypatch.setattr(settings, "CLASSIFIER_PATH", tmp_path / "missing_classifier.joblib")
    assert ml_service_module.ml_service.is_trained() is False
