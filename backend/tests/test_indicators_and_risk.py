"""
Tests for the rule-based indicator engine, risk engine, and NLP cleaning.
These use only the standard library plus app code (no FastAPI/scikit-learn),
so they run fast and exercise the scoring logic directly.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.services.analysis_pipeline import simple_risk_level  # noqa: E402
from app.services.indicator_service import detect_indicators  # noqa: E402
from app.services.nlp_service import clean_text, extract_urls  # noqa: E402
from app.services.risk_engine import calculate_risk  # noqa: E402

SCAM = (
    "Dear Customer, your account will be suspended in 24 hours due to incomplete KYC. "
    "Click http://bit.ly/kyc-verify-now and enter your net banking PIN immediately."
)


def names(text):
    return {i["name"] for i in detect_indicators(text)}


def test_scam_message_fires_multiple_indicators():
    found = names(SCAM)
    assert {"urgency", "account_suspension_threat", "suspicious_link", "credential_request"} <= found


def test_every_indicator_has_evidence_and_description():
    for indicator in detect_indicators(SCAM):
        assert indicator["evidence"]
        assert indicator["description"]


def test_genuine_otp_notice_is_not_flagged_as_otp_request():
    text = "Your OTP is 482913. Do not share this OTP with anyone, including bank staff."
    assert "otp_request" not in names(text)


def test_otp_request_is_flagged():
    assert "otp_request" in names("Please share the OTP you received to confirm your identity.")


def test_legit_message_with_bank_and_urgent_words_scores_low():
    text = "Urgent: your bank statement for the account ending 4521 is ready in the app."
    indicators = detect_indicators(text)
    # Even with a (hypothetical) moderately suspicious ML signal, rules alone stay low.
    risk = calculate_risk(0.20, indicators)
    assert risk["verdict"] == "likely_safe"


def test_weak_indicators_alone_are_halved():
    weak = [
        {"name": "urgency", "weight": 15, "severity": "medium"},
        {"name": "financial_context", "weight": 10, "severity": "low"},
    ]
    assert calculate_risk(0.0, weak)["indicator_points"] == 12  # round(25 * 0.5)


def test_strong_indicator_makes_all_indicators_count_fully():
    mixed = [
        {"name": "urgency", "weight": 15, "severity": "medium"},
        {"name": "suspicious_link", "weight": 20, "severity": "high"},
    ]
    assert calculate_risk(0.0, mixed)["indicator_points"] == 35


def test_single_critical_indicator_counts_fully():
    one = [{"name": "otp_request", "weight": 22, "severity": "critical"}]
    assert calculate_risk(0.0, one)["indicator_points"] == 22


def test_risk_is_deterministic_and_bounded():
    inds = detect_indicators(SCAM)
    first = calculate_risk(0.97, inds)
    assert first == calculate_risk(0.97, inds)
    assert 0 <= first["risk_score"] <= 100
    assert first["verdict"] == "scam"


def test_indicator_points_are_capped():
    many = [{"name": str(i), "weight": 25, "severity": "high"} for i in range(6)]
    assert calculate_risk(0.0, many)["indicator_points"] == 40


def test_simple_risk_levels_match_verdict_cutoffs():
    assert simple_risk_level(10) == "LOW"
    assert simple_risk_level(25) == "MEDIUM"
    assert simple_risk_level(59) == "MEDIUM"
    assert simple_risk_level(60) == "HIGH"


def test_clean_text_normalizes_and_replaces_urls():
    cleaned = clean_text("  URGENT!!  Click   http://bit.ly/x  now ")
    assert cleaned == "urgent!! click <url> now"
    assert extract_urls("go to http://bit.ly/x now") == ["http://bit.ly/x"]


def test_clean_text_handles_empty_input():
    assert clean_text("") == ""
