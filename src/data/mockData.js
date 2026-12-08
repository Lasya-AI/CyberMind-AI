// Mock data for the CyberMind AI frontend.
//
// The shape of `analysisResult` objects here matches, field-for-field, the
// JSON contract the FastAPI backend will return from POST /api/v1/analyze/text.
// Keeping the field names identical (snake_case, same keys) means the UI
// components never need to change when mock data is swapped for real data —
// only src/api/analysisService.js changes.

export const SAMPLE_MESSAGES = [
  {
    id: "sample-banking",
    label: "Bank KYC alert",
    text:
      "Dear Customer, your account will be suspended in 24 hours due to incomplete KYC. " +
      "Click http://bit.ly/kyc-verify-now and enter your net banking PIN immediately to avoid blocking.",
  },
  {
    id: "sample-job",
    label: "Work-from-home offer",
    text:
      "Congratulations! You are selected for a Part Time Job. Earn Rs.5000 daily by liking YouTube videos. " +
      "Register now and pay Rs.499 registration fee to activate your account today only.",
  },
  {
    id: "sample-legit",
    label: "Legitimate delivery update",
    text:
      "Your order #48213 has been shipped and is expected to arrive on Thursday. " +
      "Track your package anytime from the Orders section of the app.",
  },
];

// One representative "scam" result and one "safe" result, used by the mock
// service and by the History page.
export const MOCK_RESULTS = {
  scam: {
    verdict: "scam",
    category: "banking_kyc",
    category_label: "Banking / KYC Scam",
    risk_score: 87,
    risk_level: "high",
    confidence: 0.91,
    indicators: [
      {
        name: "urgency",
        label: "Urgency Detected",
        evidence: "\"will be suspended in 24 hours\" pressures immediate action.",
        weight: 15,
        severity: "high",
      },
      {
        name: "financial_context",
        label: "Financial Context",
        evidence: "Message references account status and a banking PIN.",
        weight: 18,
        severity: "high",
      },
      {
        name: "credential_request",
        label: "Credential Request",
        evidence: "Directly asks the user to enter a net banking PIN.",
        weight: 25,
        severity: "critical",
      },
      {
        name: "suspicious_link",
        label: "Suspicious Link",
        evidence: "Uses a shortened URL (bit.ly) instead of an official domain.",
        weight: 20,
        severity: "high",
      },
    ],
    explanation:
      "This message shows several patterns commonly associated with financial scams. " +
      "It creates urgency around account suspension, references KYC and banking details, " +
      "and asks the reader to follow a shortened link and enter a banking PIN — a combination " +
      "that legitimate banks do not use in SMS or chat messages.",
    recommended_actions: [
      "Do not click the link in the message.",
      "Never enter your PIN, password, or OTP outside your bank's official app.",
      "Verify any account issue by opening your bank's app directly or calling the number on your card.",
      "Report or block the sender if your messaging app allows it.",
    ],
    disclaimer: "ML-based estimate from an academic prototype, not verified threat intelligence.",
    model_version: "v1-mock",
    attack_flow: [
      "Suspicious Message",
      "Creates Urgency",
      "User Clicks Link",
      "Fake Verification Page",
      "Credentials Requested",
      "Potential Account Compromise",
    ],
  },
  safe: {
    verdict: "safe",
    category: "legitimate",
    category_label: "Legitimate Message",
    risk_score: 6,
    risk_level: "low",
    confidence: 0.88,
    indicators: [],
    explanation:
      "This message does not show the patterns CyberMind associates with scams — no urgency, no " +
      "request for credentials or payment, and no suspicious links. It reads as a routine notification.",
    recommended_actions: [
      "No action needed — this message appears routine.",
      "Still avoid sharing OTPs or passwords with anyone who contacts you first.",
    ],
    disclaimer: "ML-based estimate from an academic prototype, not verified threat intelligence.",
    model_version: "v1-mock",
    attack_flow: [],
  },
};

// Mock history entries for the Analysis History page.
export const MOCK_HISTORY = [
  {
    id: "h1",
    date: "Today, 10:42 AM",
    type: "Message",
    category: "Banking / KYC Scam",
    risk_score: 87,
    risk_level: "high",
    verdict: "scam",
  },
  {
    id: "h2",
    date: "Today, 9:15 AM",
    type: "Message",
    category: "Job Scam",
    risk_score: 72,
    risk_level: "medium",
    verdict: "suspicious",
  },
  {
    id: "h3",
    date: "Yesterday, 6:03 PM",
    type: "Message",
    category: "Legitimate Message",
    risk_score: 9,
    risk_level: "low",
    verdict: "safe",
  },
  {
    id: "h4",
    date: "Yesterday, 11:27 AM",
    type: "Message",
    category: "Prize / Lottery Scam",
    risk_score: 94,
    risk_level: "critical",
    verdict: "scam",
  },
  {
    id: "h5",
    date: "2 days ago",
    type: "Message",
    category: "Impersonation Scam",
    risk_score: 65,
    risk_level: "medium",
    verdict: "suspicious",
  },
];
