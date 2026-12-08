"""
Explanation service.

Turns an ALREADY-DECIDED structured result (verdict, category, indicators,
risk level) into a human-readable explanation, recommended actions, and an
attack-flow sequence for the frontend's AttackFlow component.

Pipeline order this service depends on (do not reorder):

    TEXT -> NLP -> ML MODEL -> INDICATOR ENGINE -> RISK ENGINE -> EXPLANATION

This service NEVER decides whether something is a scam — by the time
generate_explanation() is called, the verdict/category/risk_level are
already final. That separation is what keeps a future GenAI layer safe to
add: it can only rephrase a decision that was already made by the ML +
indicator + risk pipeline, never make the decision itself.

GENAI PREPARATION
------------------
`ExplanationProvider` is the seam for a future LLM-based explanation layer.
`TemplateExplanationProvider` (used today) needs no external API and no API
key, so the backend works fully offline. A future `LLMExplanationProvider`
would implement the same `explain()` signature, receiving the finished
structured result and returning only prose — it still could not change the
verdict, category, or risk_score, because those are never passed back out
of this function.
"""

from abc import ABC, abstractmethod

from app.services.indicator_service import CATEGORY_LABELS

_ACTION_LIBRARY = {
    "otp_request": "Never share an OTP with anyone — no bank or company will ever ask for one.",
    "credential_request": "Never enter your PIN or password outside your bank's official app.",
    "suspicious_link": "Do not click the link in this message.",
    "account_suspension_threat": "Verify any account issue by opening your bank's app directly, not via this message.",
    "urgency": "Slow down — legitimate organizations rarely demand action within minutes or hours.",
    "impersonation": "Confirm the sender's identity through an official, independently-found contact number.",
    "prize_bait": "Real prizes and lotteries do not require you to pay a fee to claim them.",
    "investment_promise": "Be skeptical of any investment promising guaranteed or unusually high returns.",
    "job_payment_request": "Legitimate employers do not ask candidates to pay a registration fee.",
    "verification_request": "Verify KYC or account details only through your bank's official app or branch.",
    "financial_context": "Double-check financial requests directly with the organization involved.",
}

_DEFAULT_SAFE_ACTIONS = [
    "No action needed — this message does not show CyberMind's scam indicators.",
    "Still avoid sharing OTPs, PINs, or passwords with anyone who contacts you first.",
]

_ATTACK_FLOW_BY_CATEGORY = {
    "banking_kyc": [
        "Suspicious Message",
        "Creates Urgency",
        "User Clicks Link",
        "Fake Verification Page",
        "Credentials Requested",
        "Potential Account Compromise",
    ],
    "otp_account": [
        "Suspicious Message",
        "Requests OTP",
        "User Shares OTP",
        "Attacker Authenticates",
        "Potential Account Takeover",
    ],
    "upi_payment": [
        "Suspicious Message",
        "Requests UPI PIN or Payment",
        "User Approves Request",
        "Funds Transferred to Attacker",
    ],
    "job_scam": [
        "Suspicious Message",
        "Promises Easy Income",
        "Requests Registration Fee",
        "User Pays Fee",
        "No Job Materializes",
    ],
    "investment_scam": [
        "Suspicious Message",
        "Promises Guaranteed Returns",
        "User Deposits Funds",
        "Funds Withheld or Lost",
    ],
    "lottery_prize": [
        "Suspicious Message",
        "Claims a Prize Was Won",
        "Requests a Processing Fee",
        "User Pays Fee",
        "No Prize Delivered",
    ],
    "courier_delivery": [
        "Suspicious Message",
        "Claims Delivery Issue",
        "User Clicks Link",
        "Fake Payment or Details Page",
        "Data or Funds Compromised",
    ],
    "government_impersonation": [
        "Suspicious Message",
        "Impersonates Authority",
        "Threatens Legal Action",
        "User Shares Details or Pays",
    ],
    "credential_phishing": [
        "Suspicious Message",
        "Requests Login Details",
        "User Enters Credentials",
        "Account Compromised",
    ],
}


class ExplanationProvider(ABC):
    """Interface every explanation backend (template-based or LLM) implements."""

    @abstractmethod
    def explain(
        self,
        verdict: str,
        category: str,
        risk_level: str,
        indicators: list[dict],
    ) -> str:
        """Return a plain-language explanation string. Must not alter the
        decision inputs — only describe them."""
        raise NotImplementedError


class TemplateExplanationProvider(ExplanationProvider):
    """
    Default, offline explanation generator. No external API required, which
    is why the backend works with zero GenAI API keys configured.
    """

    def explain(
        self,
        verdict: str,
        category: str,
        risk_level: str,
        indicators: list[dict],
    ) -> str:
        category_label = CATEGORY_LABELS.get(category, "an unclassified pattern")

        if verdict == "likely_safe":
            return (
                "This message does not show the patterns CyberMind associates with scams — "
                "no urgency, no request for credentials or payment, and no suspicious links. "
                "It reads as a routine message."
            )

        indicator_labels = [indicator["label"].lower() for indicator in indicators]
        if indicator_labels:
            signals_text = ", ".join(indicator_labels[:-1])
            if len(indicator_labels) > 1:
                signals_text += f", and {indicator_labels[-1]}"
            else:
                signals_text = indicator_labels[0]
        else:
            signals_text = "patterns commonly seen in scam messages"

        certainty = "shows strong signs of" if verdict == "scam" else "shows some signs that may indicate"

        return (
            f"This message {certainty} a {category_label.lower()}. CyberMind identified "
            f"{signals_text}, which are commonly associated with this category of scam. "
            f"The overall risk level is {risk_level}."
        )


def generate_recommended_actions(indicators: list[dict], verdict: str) -> list[str]:
    """
    Builds the action list from which indicators fired, so the advice is
    specific to what was actually detected rather than a generic list.
    """
    if verdict == "likely_safe":
        return list(_DEFAULT_SAFE_ACTIONS)

    actions: list[str] = []
    seen = set()
    for indicator in indicators:
        action = _ACTION_LIBRARY.get(indicator["name"])
        if action and action not in seen:
            actions.append(action)
            seen.add(action)

    actions.append("Report or block the sender if your messaging app allows it.")
    return actions


def generate_attack_flow(category: str, verdict: str) -> list[str]:
    """Returns the node sequence for the frontend's AttackFlow diagram.
    Empty for safe messages, since there's no attack to illustrate."""
    if verdict == "likely_safe":
        return []
    return _ATTACK_FLOW_BY_CATEGORY.get(category, [
        "Suspicious Message",
        "Creates Urgency or Trust",
        "User Takes Requested Action",
        "Potential Harm to User",
    ])


# Default provider used by the route layer today. Swapping this for an
# LLMExplanationProvider instance later is the entire GenAI integration —
# no other file needs to change.
explanation_provider: ExplanationProvider = TemplateExplanationProvider()
