"""
Central configuration for the CyberMind AI backend.

Everything that might change between a developer's machine, a teammate's
machine, or a future deployment lives here and is read from environment
variables (via a .env file) rather than hardcoded — no API keys or origins
are ever hardcoded elsewhere in the app.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

# Load variables from backend/.env if it exists. This is safe to call even
# when the file is missing — it just does nothing in that case.
BACKEND_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(BACKEND_ROOT / ".env")


def _split_origins(raw: str) -> list[str]:
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


class Settings:
    """Lightweight settings object — no external dependency needed for this."""

    SERVICE_NAME: str = "CyberMind AI Backend"
    VERSION: str = "0.1.0"

    # The existing Vite dev server origin is always allowed by default so the
    # frontend works out of the box; additional origins can be added via env.
    CORS_ORIGINS: list[str] = _split_origins(
        os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    )

    MODEL_DIR: Path = BACKEND_ROOT / os.getenv("MODEL_DIR", "models")
    VECTORIZER_PATH: Path = MODEL_DIR / "tfidf_vectorizer.joblib"
    CLASSIFIER_PATH: Path = MODEL_DIR / "scam_classifier.joblib"
    METRICS_PATH: Path = MODEL_DIR / "evaluation_metrics.json"

    DEMO_DATASET_PATH: Path = BACKEND_ROOT / "data" / "demo" / "demo_dataset.csv"
    PROCESSED_DIR: Path = BACKEND_ROOT / "data" / "processed"

    MAX_TEXT_LENGTH: int = 10_000

    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"


settings = Settings()
