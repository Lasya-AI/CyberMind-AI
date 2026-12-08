// Analysis API service
// ---------------------
// Every component that needs an analysis result calls the functions in this
// file — never fetch() or mock data directly. That keeps exactly one place
// to change as the backend evolves.
//
// The real FastAPI backend (see ../../backend) is the ONLY default path:
// `${VITE_API_BASE_URL}/api/v1/analyze/text` and `/api/v1/analyze/screenshot`.
//
// If the backend is unreachable or times out, a friendly error is thrown and
// the Analyze page shows it. No fake result is ever shown by accident.
//
// Mock data is OPT-IN for frontend-only development: set
// VITE_USE_MOCK=true in .env. Results from it carry `_source: "mock"` and
// Analyze.jsx shows a "demo result" notice.

import { MOCK_RESULTS, MOCK_HISTORY } from "../data/mockData.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const REQUEST_TIMEOUT_MS = 60_000;
// EasyOCR initializes weights on first run and processes images on CPU, so
// screenshot requests need a wider timeout window than plain text requests.
const SCREENSHOT_TIMEOUT_MS = 120_000;
const HEALTH_TIMEOUT_MS = 5_000;
const MOCK_DELAY_MS = 1600;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pickMockVerdict(message) {
  const text = message.toLowerCase();
  const scamSignals = ["otp", "pin", "kyc", "click", "urgent", "password", "prize", "won", "lottery", "verify now"];
  const hasSignal = scamSignals.some((word) => text.includes(word));
  return hasSignal ? MOCK_RESULTS.scam : MOCK_RESULTS.safe;
}

async function analyzeMessageMock(message) {
  await delay(MOCK_DELAY_MS);
  const result = pickMockVerdict(message);
  return { ...result, analyzed_text: message, _source: "mock" };
}

class AnalysisApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "AnalysisApiError";
    this.status = status;
  }
}

/**
 * Lightweight health check for the Dashboard status indicator.
 * Returns { online: boolean, model_trained?: boolean, version?: string }.
 */
export async function checkBackendHealth() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/health`, {
      method: "GET",
      signal: controller.signal,
    });
    if (!response.ok) {
      return { online: false };
    }
    const data = await response.json();
    return {
      online: data?.status === "ok",
      model_trained: Boolean(data?.model_trained),
      version: data?.version,
      service: data?.service,
    };
  } catch {
    return { online: false };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Analyze a text message for scam risk.
 */
export async function analyzeMessage(message) {
  if (!message || !message.trim()) {
    throw new Error("Message text is required.");
  }

  if (USE_MOCK) {
    return analyzeMessageMock(message);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/analyze/text`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: message }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      let detail = `Analysis request failed with status ${response.status}.`;
      try {
        const body = await response.json();
        if (body?.detail) detail = body.detail;
      } catch {
        // Keep generic message
      }

      if (response.status === 422) {
        throw new AnalysisApiError(detail, 422);
      }
      if (response.status === 503) {
        throw new AnalysisApiError(
          "The scam-detection model isn't trained yet on the backend. Run `python -m ml.train` inside backend/.",
          503
        );
      }
      throw new AnalysisApiError(detail || "The backend hit an unexpected error. Please try again.", response.status);
    }

    const result = await response.json();
    return { ...result, _source: "backend" };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof AnalysisApiError) {
      throw error;
    }
    if (error?.name === "AbortError") {
      throw new AnalysisApiError(
        "The analysis took too long and was stopped. Please try again.",
        0
      );
    }
    console.warn("CyberMind backend unreachable:", error);
    throw new AnalysisApiError(
      "Can't reach the CyberMind backend. Make sure it is running (uvicorn app.main:app --port 8000) and try again.",
      0
    );
  }
}

/**
 * Fetch demo history rows (explicitly tagged as demo sample data because
 * the backend does not expose a persistent /history endpoint yet).
 */
export async function fetchHistory() {
  await delay(250);
  return MOCK_HISTORY.map((row) => ({ ...row, _source: "demo" }));
}

/**
 * Analyze a screenshot image via OCR + ML pipeline.
 */
export async function analyzeScreenshot(file) {
  if (!file) {
    throw new Error("Please select a screenshot first.");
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

    if (!response.ok) {
      let detail = `Screenshot analysis failed (${response.status}).`;

      try {
        const body = await response.json();
        if (body?.detail) detail = body.detail;
      } catch {
        // Keep the default error message.
      }

      if (response.status === 503) {
        throw new AnalysisApiError(
          "The scam-detection model isn't trained yet on the backend. Run `python -m ml.train` inside backend/.",
          503
        );
      }

      throw new AnalysisApiError(detail, response.status);
    }

    const result = await response.json();

    return {
      ...result,
      _source: "backend",
    };
  } catch (error) {
    if (error instanceof AnalysisApiError) {
      throw error;
    }

    if (error?.name === "AbortError") {
      throw new AnalysisApiError(
        "Screenshot OCR took longer than 120 seconds (often caused by large high-resolution images or first-time EasyOCR model loading). Try a smaller cropped screenshot or try again.",
        0
      );
    }

    throw new AnalysisApiError(
      "Cannot reach the CyberMind backend. Please check that it is running (uvicorn app.main:app --port 8000).",
      0
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function analyzeUrl() {
  throw new Error("URL analysis is not available yet.");
}
