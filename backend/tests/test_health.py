"""Tests for GET /api/v1/health."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

client = TestClient(app)


def test_health_returns_ok_status():
    response = client.get("/api/v1/health")
    assert response.status_code == 200

    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "CyberMind AI Backend"
    assert "version" in body
    assert isinstance(body["model_trained"], bool)


def test_root_health_and_versioned_health_both_work():
    assert client.get("/health").status_code == 200
    assert client.get("/api/v1/health").status_code == 200


def test_root_welcome_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["docs"] == "/docs"


def test_model_info_structure():
    response = client.get("/model-info")
    assert response.status_code == 200
    body = response.json()
    assert body["classes"] == ["legitimate", "scam"]
    assert isinstance(body["model_trained"], bool)
    assert "note" in body
