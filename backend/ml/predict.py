"""
Quick command-line prediction, for sanity-checking the trained model
without starting the full API.

Usage (from inside backend/):

    python -m ml.predict "Your bank KYC has expired. Click this link immediately."
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.services.indicator_service import CATEGORY_LABELS, detect_indicators, infer_category  # noqa: E402
from app.services.ml_service import ModelNotTrainedError, ml_service  # noqa: E402
from app.services.risk_engine import calculate_risk  # noqa: E402


def main() -> None:
    if len(sys.argv) < 2:
        print('Usage: python -m ml.predict "message text here"')
        sys.exit(1)

    text = sys.argv[1]

    try:
        ml_result = ml_service.predict(text)
    except ModelNotTrainedError as error:
        print(f"Error: {error}")
        sys.exit(1)

    indicators = detect_indicators(text)
    risk = calculate_risk(ml_result["scam_probability"], indicators)
    category = infer_category(text, is_scam_prediction=(ml_result["label"] == "scam"))

    print(f"Text               : {text}")
    print(f"ML label           : {ml_result['label']}  (scam_probability={ml_result['scam_probability']:.3f})")
    print(f"Category            : {category} ({CATEGORY_LABELS.get(category, category)})")
    print(f"Indicators fired    : {[i['name'] for i in indicators]}")
    print(f"Risk score          : {risk['risk_score']}/100 ({risk['risk_level']})")
    print(f"Verdict             : {risk['verdict']}")


if __name__ == "__main__":
    main()
