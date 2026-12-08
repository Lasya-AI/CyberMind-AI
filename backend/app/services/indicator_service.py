"""
Indicator engine.

Detects specific social-engineering / cybersecurity signals in a message
using documented keyword and pattern rules (NOT the ML model — this is a
deliberately separate, explainable layer that the risk engine combines
with the ML prediction).

Design rule: a single keyword hit is rarely enough evidence on its own.
Where possible, an indicator fires on a *pattern* (a phrase, or a keyword
combined with surrounding context) rather than a bare word match, which is
why several patterns below are short regexes instead of a plain
`word in text` check. This keeps false positives down on ordinary messages
that happen to mention a word like "bank" or "account" in a routine way.

Each indicator that fires returns:
  name      — stable machine-readable id (matches AttackFlow/category logic)
  label     — human-readable label shown in the frontend's IndicatorCard
  evidence  — the actual snippet of text that triggered it, for transparency
  weight    — contribution to the risk score (0-25), tuned by hand and
              documented in risk_engine.py; NOT learned, so it stays
              explainable in a presentation
  severity  — low / medium / high / critical, shown alongside the label so
              severity is never color-only in the UI
"""

import re
from dataclasses import dataclass


@dataclass(frozen=True)
class IndicatorRule:
    name: str
    label: str
    pattern: re.Pattern
    weight: int
    severity: str
    description: str  # plain-English reason shown to the user


# Patterns are matched against the ORIGINAL (not TF-IDF-cleaned) text, so
# evidence snippets read naturally back to the user.
#
# CONTEXT-AWARE RULES: bare keywords like "OTP", "PIN", or "bank" appear in
# perfectly normal messages (e.g. a real bank OTP SMS says "Do not share this
# OTP"). So the OTP and credential rules only fire on REQUEST language
# (share/enter/send ... OTP/PIN), and detect_indicators() additionally skips
# any match that is directly preceded by a negation ("do not", "never").
INDICATOR_RULES: list[IndicatorRule] = [
    IndicatorRule(
        name="urgency",
        label="Urgency Detected",
        pattern=re.compile(
            r"\b(immediately|urgent(ly)?|right away|within\s+\d+\s*(hours?|hrs?|mins?|minutes?)|"
            r"act now|last chance|expires?\s+(today|soon)|expired|final notice)\b",
            re.IGNORECASE,
        ),
        weight=15,
        severity="medium",
        description="The message pressures you to act quickly, which scammers use to stop you from thinking or verifying.",
    ),
    IndicatorRule(
        name="account_suspension_threat",
        label="Account Suspension Threat",
        pattern=re.compile(
            r"\b(account\s+(will\s+be\s+|has\s+been\s+)?(suspend|block|freez|deactivat|clos)\w*|"
            r"(suspend|block|freez|deactivat)\w*\s+your\s+account)\b",
            re.IGNORECASE,
        ),
        weight=18,
        severity="high",
        description="The message threatens to block or suspend your account unless you act, a common pressure tactic.",
    ),
    IndicatorRule(
        name="financial_context",
        label="Financial Context",
        pattern=re.compile(
            r"\b(bank|kyc|account\s+number|net\s*banking|upi|debit\s*card|credit\s*card|ifsc)\b",
            re.IGNORECASE,
        ),
        weight=10,
        severity="low",
        description="The message mentions banking or account details. This alone is common in genuine messages, so it counts only weakly.",
    ),
    IndicatorRule(
        name="otp_request",
        label="OTP Request",
        pattern=re.compile(
            r"\b(share|send|provide|tell|give|forward|read\s+out|enter|confirm)\b[^.!?\n]{0,40}\b(otp|one[\s-]time\s+password)\b|"
            r"\b(otp|one[\s-]time\s+password)\b[^.!?\n]{0,30}\b(required|needed|to\s+confirm|to\s+verify)\b",
            re.IGNORECASE,
        ),
        weight=22,
        severity="critical",
        description="The message asks for a one-time password. Genuine organizations never ask you to share an OTP.",
    ),
    IndicatorRule(
        name="credential_request",
        label="Credential Request",
        pattern=re.compile(
            r"\b(enter|share|send|provide|confirm|submit|update)\b[^.!?\n]{0,40}\b(pin|password|cvv|passcode)\b",
            re.IGNORECASE,
        ),
        weight=25,
        severity="critical",
        description="The message asks you to enter or share a PIN or password, which genuine banks never request by message.",
    ),
    IndicatorRule(
        name="suspicious_link",
        label="Suspicious Link",
        pattern=re.compile(
            r"(https?://\S+|www\.\S+|\bbit\.ly\S*|\btinyurl\S*|click\s+(this|the|on\s+the)\s+link)",
            re.IGNORECASE,
        ),
        weight=20,
        severity="high",
        description="The message pushes you to open a link. CyberMind never opens links; unknown or shortened links can lead to fake pages.",
    ),
    IndicatorRule(
        name="impersonation",
        label="Impersonation Pattern",
        pattern=re.compile(
            r"\b(on\s+behalf\s+of|official\s+(notice|notification)|this\s+is\s+(rbi|sbi|income\s+tax|"
            r"customs|police|courier|amazon|flipkart))\b",
            re.IGNORECASE,
        ),
        weight=16,
        severity="high",
        description="The message claims to come from a trusted organization or authority. Verify through its official app or website.",
    ),
    IndicatorRule(
        name="prize_bait",
        label="Reward / Prize Language",
        pattern=re.compile(
            r"\b(congratulations|you\s+(have\s+)?won|winner|lucky\s+draw|lottery|claim\s+your\s+(prize|reward))\b",
            re.IGNORECASE,
        ),
        weight=17,
        severity="high",
        description="The message says you won something you did not enter for, a classic bait used to collect fees or details.",
    ),
    IndicatorRule(
        name="investment_promise",
        label="Investment Promise",
        pattern=re.compile(
            r"\b(guaranteed\s+returns?|double\s+your\s+money|risk[\s-]free\s+investment|"
            r"invest\s+now|daily\s+profit)\b",
            re.IGNORECASE,
        ),
        weight=18,
        severity="high",
        description="The message promises guaranteed or unusually high returns, which real investments cannot guarantee.",
    ),
    IndicatorRule(
        name="job_payment_request",
        label="Job / Payment Request",
        pattern=re.compile(
            r"\b(registration\s+fee|processing\s+fee|pay\s+(rs\.?|inr|\u20b9)\s?\d+|"
            r"part\s*time\s+job|work\s+from\s+home\s+job)\b",
            re.IGNORECASE,
        ),
        weight=16,
        severity="medium",
        description="The message asks for an upfront fee or offers easy income, both typical of job and payment scams.",
    ),
    IndicatorRule(
        name="verification_request",
        label="Verification Request",
        pattern=re.compile(
            r"\b(verify\s+your\s+(account|identity|details|kyc)|update\s+your\s+kyc|"
            r"confirm\s+your\s+details)\b",
            re.IGNORECASE,
        ),
        weight=14,
        severity="medium",
        description="The message asks you to verify your account or details through the message itself instead of an official app.",
    ),
]

# If one of these appears right before a match, the message is WARNING the
# reader ("do not share your OTP"), not asking for it, so the match is skipped.
_NEGATION_BEFORE = re.compile(r"(do\s+not|don'?t|never|dont|should\s+not|shouldn'?t)\W+(\w+\W+){0,3}$", re.IGNORECASE)


def _is_negated(text: str, match_start: int) -> bool:
    window = text[max(0, match_start - 30):match_start]
    return bool(_NEGATION_BEFORE.search(window))


def detect_indicators(original_text: str) -> list[dict]:
    """
    Run every rule against the raw message text and return the indicators
    that fired, each with its evidence snippet and plain-English description.

    These are RULES, not machine learning. Returns plain dicts matching the
    Indicator schema so routes can pass them straight into Pydantic.
    """
    hits: list[dict] = []

    for rule in INDICATOR_RULES:
        for match in rule.pattern.finditer(original_text):
            if _is_negated(original_text, match.start()):
                continue
            hits.append(
                {
                    "name": rule.name,
                    "label": rule.label,
                    "evidence": match.group(0).strip(),
                    "weight": rule.weight,
                    "severity": rule.severity,
                    "description": rule.description,
                }
            )
            break  # one hit per rule is enough

    return hits


# --------------------------------------------------------------------------
# Category inference
# --------------------------------------------------------------------------
# Rule-assisted only, as specified: this is NOT a trained multi-class
# classifier. It maps the indicators that fired (plus a few extra keyword
# checks) to the closest category in ScamCategory. When a real multi-class
# model is trained later, this function is the seam to replace — nothing
# else in the pipeline needs to change, since it already returns a plain
# string category id.

_CATEGORY_KEYWORDS: list[tuple[str, re.Pattern]] = [
    ("otp_account", re.compile(r"\botp\b", re.IGNORECASE)),
    ("banking_kyc", re.compile(r"\b(kyc|net\s*banking|bank)\b", re.IGNORECASE)),
    ("upi_payment", re.compile(r"\b(upi|gpay|phonepe|paytm)\b", re.IGNORECASE)),
    ("job_scam", re.compile(r"\b(part\s*time\s+job|work\s+from\s+home)\b", re.IGNORECASE)),
    ("investment_scam", re.compile(r"\b(invest|guaranteed\s+returns?|double\s+your\s+money)\b", re.IGNORECASE)),
    ("lottery_prize", re.compile(r"\b(lottery|lucky\s+draw|prize|you\s+(have\s+)?won)\b", re.IGNORECASE)),
    ("courier_delivery", re.compile(r"\b(courier|parcel|shipment|delivery\s+(failed|pending))\b", re.IGNORECASE)),
    ("government_impersonation", re.compile(r"\b(income\s+tax|rbi|police|customs|government)\b", re.IGNORECASE)),
    ("customer_support", re.compile(r"\b(customer\s+(care|support)|helpdesk)\b", re.IGNORECASE)),
    ("credential_phishing", re.compile(r"\b(password|pin|login\s+details)\b", re.IGNORECASE)),
]

CATEGORY_LABELS: dict[str, str] = {
    "banking_kyc": "Banking / KYC Scam",
    "upi_payment": "UPI Payment Scam",
    "otp_account": "OTP / Account Scam",
    "job_scam": "Job Scam",
    "investment_scam": "Investment Scam",
    "lottery_prize": "Lottery / Prize Scam",
    "courier_delivery": "Courier / Delivery Scam",
    "government_impersonation": "Government Impersonation Scam",
    "customer_support": "Customer Support Scam",
    "credential_phishing": "Credential Phishing",
    "legitimate": "Legitimate Message",
    "other": "Unclassified Scam Pattern",
}


def infer_category(original_text: str, is_scam_prediction: bool) -> str:
    """
    Rule-assisted category guess. Only called when the ML model predicts
    "scam" — a legitimate message is always categorized as "legitimate"
    rather than forced into one of the scam buckets.
    """
    if not is_scam_prediction:
        return "legitimate"

    for category, pattern in _CATEGORY_KEYWORDS:
        if pattern.search(original_text):
            return category

    return "other"
