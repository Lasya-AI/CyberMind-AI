"""
Single place where the full analysis pipeline runs, so every endpoint
(/api/v1/analyze/text and /api/v1/analyze) shares the SAME logic and there
is no duplicated pipeline to keep in sync.

    TEXT -> NLP -> ML MODEL -> INDICATOR ENGINE -> RISK ENGINE -> EXPLANATION

Raises ModelNotTrainedError if no trained model is available (the routes
turn that into HTTP 503).
"""

from app.services.explanation_service import (
    explanation_provider,
    generate_attack_flow,
    generate_recommended_actions,
)
from app.services.indicator_service import CATEGORY_LABELS, detect_indicators, infer_category
from app.services.ml_service import ml_service
from app.services.risk_engine import calculate_risk

DISCLAIMER = "ML-based estimate from an academic prototype, not verified threat intelligence."
MODEL_VERSION = "tfidf-logistic-v1"


def run_analysis(text: str) -> dict:
    """Run the pipeline and return every intermediate and final result."""
    ml_result = ml_service.predict(text)  # may raise ModelNotTrainedError
    indicators = detect_indicators(text)
    risk = calculate_risk(ml_result["scam_probability"], indicators)

    category = infer_category(text, is_scam_prediction=(ml_result["label"] == "scam"))
    explanation = explanation_provider.explain(
        verdict=risk["verdict"],
        category=category,
        risk_level=risk["risk_level"],
        indicators=indicators,
    )

    return {
        "ml": ml_result,
        "indicators": indicators,
        "risk": risk,
        "category": category,
        "category_label": CATEGORY_LABELS.get(category, "Unclassified Scam Pattern"),
        "explanation": explanation,
        "recommended_actions": generate_recommended_actions(indicators, risk["verdict"]),
        "attack_flow": generate_attack_flow(category, risk["verdict"]),
        "disclaimer": DISCLAIMER,
        "model_version": MODEL_VERSION,
    }


def simple_risk_level(risk_score: int) -> str:
    """3-level label for the simplified API. Thresholds match the verdict
    cut-offs in risk_engine (25 and 60) so the two never disagree."""
    if risk_score >= 60:
        return "HIGH"
    if risk_score >= 25:
        return "MEDIUM"
    return "LOW"
