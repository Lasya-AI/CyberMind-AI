"""
NLP preprocessing service.

Used by BOTH the training pipeline (ml/train.py) and the live prediction
path (app/services/ml_service.py), so the exact same cleaning is applied to
training data and to a live request — a mismatch there is one of the most
common (and hardest to debug) sources of a model that "works in training"
but performs badly in production.

Deliberately conservative: scam messages often depend on specific terms
(OTP, KYC, UPI, urgent, click, prize, refund, password, PIN...) to be
detected at all, so we do NOT stem, lemmatize, or strip stopwords/punctuation
aggressively. TF-IDF with unigrams+bigrams handles the rest.
"""

import re

URL_PATTERN = re.compile(r"(https?://\S+|www\.\S+|\S+\.(?:com|in|co|net|org|xyz|info)\b\S*)", re.IGNORECASE)
WHITESPACE_PATTERN = re.compile(r"\s+")


def extract_urls(text: str) -> list[str]:
    """Return every URL-like substring found in the text, in order of appearance."""
    return URL_PATTERN.findall(text)


def clean_text(text: str) -> str:
    """
    Normalize raw message text before feature extraction.

    Steps:
      1. Lowercase — TF-IDF is case-sensitive by default, and scam text
         has no reliable casing convention to preserve.
      2. Replace URLs with a single <URL> token. Keeping a literal URL as a
         feature would make the vectorizer treat two different scam links as
         two unrelated, rarely-seen tokens; the presence of *any* link is
         the signal that matters for the ML feature space. The raw URLs
         themselves are still extracted separately (see extract_urls) for
         the indicator engine, which does want to see the literal string.
      3. Collapse repeated whitespace/newlines into single spaces.
      4. Trim leading/trailing whitespace.

    Punctuation is intentionally left in place: patterns like "!!!" or "?"
    repetition are themselves mild urgency signals, and stripping them
    would remove information TF-IDF's bigrams could otherwise use.
    """
    if text is None:
        return ""

    normalized = text.lower()
    normalized = URL_PATTERN.sub(" <url> ", normalized)
    normalized = WHITESPACE_PATTERN.sub(" ", normalized)
    return normalized.strip()


def preprocess_for_model(text: str) -> str:
    """Entry point used by both training and prediction. Kept as a thin
    wrapper so preprocessing steps can be extended later (e.g. emoji
    normalization) in exactly one place."""
    return clean_text(text)
