"""
Risk engine.

Combines the ML prediction with the indicator engine's findings into a
single, deterministic risk_score (0-100), risk_level, and verdict.

THE FORMULA (documented here so it can be explained in a presentation
without digging through code):

    risk_score = ml_points + indicator_points

    ml_points        = round(scam_probability * ML_WEIGHT)
                        ML_WEIGHT = 60  -> the ML model can contribute at
                        most 60 of the 100 points, scaled linearly by how
                        confident it is that the message is a scam.

    indicator_points  = min(sum(indicator.weight for each fired indicator),
                             INDICATOR_WEIGHT)
                        INDICATOR_WEIGHT = 40 -> rule-based indicators can
                        contribute at most 40 of the 100 points combined,
                        even if many indicators fire, so a single message
                        can't be pushed to 100 by indicators alone without
                        ML agreement.

    risk_score = min(100, ml_points + indicator_points)

    Guard: if indicators fired but NONE is strong (severity high/critical),
    the indicator sum is halved first (weak keywords alone are weak evidence).

NOTE: ml_points uses the Logistic Regression probability only as a scaled
signal. It is NOT a calibrated real-world probability of a scam, and the
final score is a transparent heuristic, not a statistical probability.

This means: a message the ML model is confident about is meaningfully
scored even with zero indicators (up to 60), and a message with many scam
indicators but a less confident ML score still gets pulled up, but the two
signals are capped so neither one alone can dominate the score. Nothing in
this formula is random — the same input always produces the same score.

RISK LEVEL BANDS (0-100):
    0  - 24   low
    25 - 49   medium
    50 - 74   high
    75 - 100  critical

VERDICT:
    risk_score < 25                    -> likely_safe
    25 <= risk_score < 60               -> suspicious
    risk_score >= 60                    -> scam
"""

ML_WEIGHT = 60
INDICATOR_WEIGHT = 40
WEAK_EVIDENCE_FACTOR = 0.5
STRONG_SEVERITIES = ("high", "critical")

RISK_LEVEL_BANDS = (
    (75, "critical"),
    (50, "high"),
    (25, "medium"),
    (0, "low"),
)


def _risk_level_for_score(score: int) -> str:
    for threshold, level in RISK_LEVEL_BANDS:
        if score >= threshold:
            return level
    return "low"  # unreachable given the bands above end at 0, but kept for safety


def _verdict_for_score(score: int) -> str:
    if score >= 60:
        return "scam"
    if score >= 25:
        return "suspicious"
    return "likely_safe"


def calculate_risk(scam_probability: float, indicators: list[dict]) -> dict:
    """
    Args:
        scam_probability: the ML model's probability that the message is a
            scam, in [0, 1] (from ml_service.predict()).
        indicators: the list of indicator dicts returned by
            indicator_service.detect_indicators().

    Returns:
        {
          "risk_score": int (0-100),
          "risk_level": "low" | "medium" | "high" | "critical",
          "verdict": "likely_safe" | "suspicious" | "scam",
          "ml_points": int,          # for transparency / debugging / demo
          "indicator_points": int,
        }
    """
    ml_points = round(scam_probability * ML_WEIGHT)

    indicator_weight_sum = sum(indicator["weight"] for indicator in indicators)

    # WEAK-EVIDENCE GUARD: words like "urgent" or "bank" appear in many
    # genuine messages. If NO strong (high/critical) indicator fired, the
    # indicator sum counts at half weight, so weak keywords alone cannot push
    # a routine message into "suspicious".
    has_strong_indicator = any(i["severity"] in STRONG_SEVERITIES for i in indicators)
    if indicators and not has_strong_indicator:
        indicator_weight_sum = round(indicator_weight_sum * WEAK_EVIDENCE_FACTOR)

    indicator_points = min(indicator_weight_sum, INDICATOR_WEIGHT)

    risk_score = min(100, ml_points + indicator_points)
    risk_level = _risk_level_for_score(risk_score)
    verdict = _verdict_for_score(risk_score)

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "verdict": verdict,
        "ml_points": ml_points,
        "indicator_points": indicator_points,
    }
