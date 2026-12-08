"""
Pydantic schemas for the /api/v1/analyze/text endpoint.

The field names in AnalysisResponse are deliberately identical to the mock
result shape already consumed by the React frontend
(cybermind-ai/src/data/mockData.js and the components in src/components/).
That consistency is what lets the frontend swap mock data for real backend
data without any component changes.
"""

from typing import Literal

from pydantic import BaseModel, Field, field_validator

from app.config import settings

Verdict = Literal["likely_safe", "suspicious", "scam"]
RiskLevel = Literal["low", "medium", "high", "critical"]

ScamCategory = Literal[
    "banking_kyc",
    "upi_payment",
    "otp_account",
    "job_scam",
    "investment_scam",
    "lottery_prize",
    "courier_delivery",
    "government_impersonation",
    "customer_support",
    "credential_phishing",
    "legitimate",
    "other",
]


class AnalyzeTextRequest(BaseModel):
    """Request body for POST /api/v1/analyze/text."""

    text: str = Field(
        ...,
        min_length=1,
        max_length=settings.MAX_TEXT_LENGTH,
        description="The suspicious message text to analyze.",
    )

    @field_validator("text")
    @classmethod
    def text_must_not_be_blank(cls, value: str) -> str:
        # min_length=1 alone would still accept a string of pure whitespace.
        if not value.strip():
            raise ValueError("text must not be empty or whitespace-only")
        return value


class Indicator(BaseModel):
    """One detected cybersecurity/social-engineering signal."""

    name: str
    label: str
    evidence: str
    weight: int
    severity: Literal["low", "medium", "high", "critical"]
    description: str = ""


class AnalysisResponse(BaseModel):
    """Response body for POST /api/v1/analyze/text."""

    verdict: Verdict
    category: ScamCategory
    category_label: str
    risk_score: int = Field(..., ge=0, le=100)
    risk_level: RiskLevel
    confidence: float = Field(..., ge=0.0, le=1.0)
    indicators: list[Indicator]
    explanation: str
    recommended_actions: list[str]
    attack_flow: list[str]
    disclaimer: str
    model_version: str


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    model_trained: bool


# ---------------------------------------------------------------------------
# Simplified API (POST /api/v1/analyze) — request and response models
# ---------------------------------------------------------------------------
SimpleRiskLevel = Literal["LOW", "MEDIUM", "HIGH"]
Prediction = Literal["legitimate", "suspicious", "scam"]


class AnalyzeMessageRequest(BaseModel):
    """Request body for POST /api/v1/analyze."""

    message: str = Field(..., min_length=1, max_length=settings.MAX_TEXT_LENGTH)

    @field_validator("message")
    @classmethod
    def message_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("message must not be empty or whitespace-only")
        return value


class SimpleIndicator(BaseModel):
    name: str
    description: str
    evidence: str


class SimpleAnalysisResponse(BaseModel):
    prediction: Prediction
    risk_score: int = Field(..., ge=0, le=100)
    risk_level: SimpleRiskLevel
    category: ScamCategory
    ml_scam_probability: float = Field(..., ge=0.0, le=1.0)
    indicators: list[SimpleIndicator]
    explanation: str
    recommendations: list[str]
    disclaimer: str
    model_version: str


class ModelInfoResponse(BaseModel):
    model_trained: bool
    model_type: str
    vectorizer: str
    classes: list[str]
    trained_on_demo_data: bool | None = None
    metrics: dict | None = None
    note: str
