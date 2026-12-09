
// CyberMind AI - Analysis API Service

import { MOCK_RESULTS, MOCK_HISTORY } from "../data/mockData.js";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8001"
).replace(/\/+$/, "");

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const REQUEST_TIMEOUT_MS = 30000;
const SCREENSHOT_TIMEOUT_MS = 60000;
const HEALTH_TIMEOUT_MS = 5000;
const MOCK_DELAY_MS = 1000;

class AnalysisApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "AnalysisApiError";
    this.status = status;
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function validateMessage(message) {
  if (typeof message !== "string" || !message.trim()) {
    throw new AnalysisApiError("Please enter a message to analyze.");
  }

  return message.trim();
}

async function readResponse(response) {
  let data;

  try {
    data = await response.json();
  } catch {
    throw new AnalysisApiError(
      "The backend returned an invalid JSON response.",
      response.status
    );
  }

  if (!response.ok) {
    throw new AnalysisApiError(
      data?.detail ||
        `Request failed with status ${response.status}.`,
      response.status
    );
  }

  return data;
}

function pickMockVerdict(message) {
  const text = message.toLowerCase();

  const scamSignals = [
    "otp",
    "pin",
    "kyc",
    "click",
    "urgent",
    "password",
    "prize",
    "won",
    "lottery",
    "verify now",
  ];

  return scamSignals.some((word) => text.includes(word))
    ? MOCK_RESULTS.scam
    : MOCK_RESULTS.safe;
}

async function analyzeMessageMock(message) {
  await delay(MOCK_DELAY_MS);

  return {
    ...pickMockVerdict(message),
    analyzed_text: message,
    _source: "mock",
  };
}

// -----------------------------
// Backend health check
// -----------------------------

export async function checkBackendHealth() {
  const controller = new AbortController();

  const timeoutId = setTimeout(
    () => controller.abort(),
    HEALTH_TIMEOUT_MS
  );

  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: "GET",
      signal: controller.signal,
    });

    const data = await readResponse(response);

    return {
      online: data?.status === "ok",
      model_trained: Boolean(data?.model_trained),
      version: data?.version,
      service: data?.service,
    };
  } catch (error) {
    console.error("Backend health check failed:", error);

    return {
      online: false,
      error: error.message,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

// -----------------------------
// Text message analysis
// -----------------------------

export async function analyzeMessage(message) {
  const cleanMessage = validateMessage(message);

  if (USE_MOCK) {
    return analyzeMessageMock(cleanMessage);
  }

  const controller = new AbortController();

  const timeoutId = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  try {
    console.log("[CyberMind] Sending text to backend...");

    const response = await fetch(
      `${API_BASE_URL}/api/v1/analyze/text`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          text: cleanMessage,
        }),
        signal: controller.signal,
      }
    );

    console.log(
      "[CyberMind] Backend HTTP status:",
      response.status
    );

    const result = await readResponse(response);

    if (!result || typeof result !== "object") {
      throw new AnalysisApiError(
        "The backend returned an empty analysis result."
      );
    }

    if (!result.verdict || result.risk_score === undefined) {
      console.error("[CyberMind] Unexpected backend response:", result);

      throw new AnalysisApiError(
        "The backend response is missing verdict or risk score."
      );
    }

    console.log("[CyberMind] Analysis completed:", result);

    return {
      ...result,
      analyzed_text: result.analyzed_text || cleanMessage,
      _source: "backend",
    };
  } catch (error) {
    if (error instanceof AnalysisApiError) {
      throw error;
    }

    if (error.name === "AbortError") {
      throw new AnalysisApiError(
        "Analysis timed out. Please try again.",
        0
      );
    }

    console.error("[CyberMind] Text analysis failed:", error);

    throw new AnalysisApiError(
      `Unable to communicate with the backend at ${API_BASE_URL}. ${error.message}`,
      0
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

// -----------------------------
// Demo history
// -----------------------------

export async function fetchHistory() {
  await delay(250);

  return MOCK_HISTORY.map((row) => ({
    ...row,
    _source: "demo",
  }));
}

// -----------------------------
// Screenshot analysis
// -----------------------------

export async function analyzeScreenshot(file) {
  if (!file) {
    throw new AnalysisApiError("Please select a screenshot first.");
  }

  if (USE_MOCK) {
    throw new AnalysisApiError(
      "Screenshot analysis requires the real backend."
    );
  }

  const controller = new AbortController();

  const timeoutId = setTimeout(
    () => controller.abort(),
    SCREENSHOT_TIMEOUT_MS
  );

  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
      `${API_BASE_URL}/api/v1/analyze/screenshot`,
      {
        method: "POST",
        body: formData,
        signal: controller.signal,
      }
    );

    const result = await readResponse(response);

    return {
      ...result,
      _source: "backend",
    };
  } catch (error) {
    if (error instanceof AnalysisApiError) {
      throw error;
    }

    if (error.name === "AbortError") {
      throw new AnalysisApiError(
        "Screenshot analysis timed out. Try a smaller image."
      );
    }

    console.error("[CyberMind] Screenshot analysis failed:", error);

    throw new AnalysisApiError(
      `Screenshot analysis failed: ${error.message}`
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

// -----------------------------
// URL analysis - not implemented
// -----------------------------

export async function analyzeUrl() {
  throw new AnalysisApiError(
    "URL analysis is not available yet."
  );
}
