
// ============================================
// CYBERMIND AI - ANALYSIS API SERVICE
// Browser OCR + FastAPI ML Analysis
// ============================================

import { MOCK_RESULTS, MOCK_HISTORY } from "../data/mockData.js";

// --------------------------------------------
// API CONFIGURATION
// --------------------------------------------

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8001"
).replace(/\/+$/, "");

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const REQUEST_TIMEOUT_MS = 30000;
const HEALTH_TIMEOUT_MS = 5000;
const MOCK_DELAY_MS = 1000;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// --------------------------------------------
// CUSTOM API ERROR
// --------------------------------------------

class AnalysisApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "AnalysisApiError";
    this.status = status;
  }
}

// --------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function validateMessage(message) {
  if (typeof message !== "string" || !message.trim()) {
    throw new AnalysisApiError(
      "Please enter a message to analyze."
    );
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

// --------------------------------------------
// MOCK ANALYSIS
// --------------------------------------------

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

// ============================================
// BACKEND HEALTH CHECK
// ============================================

export async function checkBackendHealth() {
  const controller = new AbortController();

  const timeoutId = setTimeout(
    () => controller.abort(),
    HEALTH_TIMEOUT_MS
  );

  try {
    const response = await fetch(
      `${API_BASE_URL}/health`,
      {
        method: "GET",
        signal: controller.signal,
      }
    );

    const data = await readResponse(response);

    return {
      online: data?.status === "ok",
      model_trained: Boolean(data?.model_trained),
      version: data?.version,
      service: data?.service,
    };

  } catch (error) {
    console.error(
      "[CyberMind] Backend health check failed:",
      error
    );

    return {
      online: false,
      error: error.message,
    };

  } finally {
    clearTimeout(timeoutId);
  }
}

// ============================================
// TEXT MESSAGE ANALYSIS
// ============================================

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
    console.log(
      "[CyberMind] Sending text to backend..."
    );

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

    if (
      !result.verdict ||
      result.risk_score === undefined
    ) {
      console.error(
        "[CyberMind] Unexpected backend response:",
        result
      );

      throw new AnalysisApiError(
        "The backend response is missing verdict or risk score."
      );
    }

    console.log(
      "[CyberMind] Analysis completed:",
      result
    );

    return {
      ...result,
      analyzed_text:
        result.analyzed_text || cleanMessage,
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

    console.error(
      "[CyberMind] Text analysis failed:",
      error
    );

    throw new AnalysisApiError(
      `Unable to communicate with the backend at ${API_BASE_URL}. ${error.message}`,
      0
    );

  } finally {
    clearTimeout(timeoutId);
  }
}

// ============================================
// DEMO HISTORY
// ============================================

export async function fetchHistory() {
  await delay(250);

  return MOCK_HISTORY.map((row) => ({
    ...row,
    _source: "demo",
  }));
}

// ============================================
// SCREENSHOT ANALYSIS - BROWSER OCR
// ============================================

export async function analyzeScreenshot(file) {
  if (!file) {
    throw new AnalysisApiError(
      "Please select a screenshot first."
    );
  }

  if (USE_MOCK) {
    throw new AnalysisApiError(
      "Screenshot analysis requires the real backend."
    );
  }

  // Validate image type.
  if (
    !file.type ||
    !file.type.startsWith("image/")
  ) {
    throw new AnalysisApiError(
      "Please upload a valid image file."
    );
  }

  // Validate image size.
  if (file.size > MAX_IMAGE_SIZE) {
    throw new AnalysisApiError(
      "Image must be 5 MB or smaller."
    );
  }

  let worker = null;
  let extractedText = "";

  try {
    console.log(
      "[CyberMind OCR] Starting browser-based OCR..."
    );

    // Dynamically load Tesseract.js only when needed.
    const { createWorker } = await import("tesseract.js");

    // Create one English OCR worker.
    worker = await createWorker(
      "eng",
      1,
      {
        logger: (message) => {
          if (message.status) {
            const progress = Number.isFinite(
              message.progress
            )
              ? ` ${Math.round(message.progress * 100)}%`
              : "";

            console.log(
              `[CyberMind OCR] ${message.status}${progress}`
            );
          }
        },
      }
    );

    console.log(
      "[CyberMind OCR] Extracting screenshot text..."
    );

    // Recognize text directly from the uploaded File.
    const { data } = await worker.recognize(file);

    extractedText = String(
      data?.text || ""
    ).trim();

  } catch (error) {
    console.error(
      "[CyberMind OCR] Extraction failed:",
      error
    );

    throw new AnalysisApiError(
      `Screenshot text extraction failed: ${
        error?.message || "Unknown OCR error."
      }`
    );

  } finally {
    // Always release browser OCR resources.
    if (worker) {
      try {
        await worker.terminate();

        console.log(
          "[CyberMind OCR] Worker terminated successfully."
        );

      } catch (error) {
        console.warn(
          "[CyberMind OCR] Worker cleanup warning:",
          error
        );
      }
    }
  }

  // Check extracted text.
  if (!extractedText) {
    throw new AnalysisApiError(
      "No readable text found in the screenshot. Please upload a clearer image."
    );
  }

  if (extractedText.length > 10000) {
    throw new AnalysisApiError(
      "The screenshot contains too much text. Please upload an image with less text."
    );
  }

  console.log(
    "[CyberMind OCR] Extraction completed. Characters:",
    extractedText.length
  );

  // Send extracted text to the existing FastAPI
  // text-analysis endpoint.
  const result = await analyzeMessage(extractedText);

  // Return the usual analysis result along with OCR data.
  return {
    ...result,

    analyzed_text: extractedText,
    extracted_text: extractedText,

    ocr_engine: "Tesseract.js (Browser)",

    _source: "backend",
  };
}

// ============================================
// URL ANALYSIS - NOT IMPLEMENTED
// ============================================

export async function analyzeUrl() {
  throw new AnalysisApiError(
    "URL analysis is not available yet."
  );
}
