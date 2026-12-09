
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldAlert,
  Link2,
  KeyRound,
  Clock,
  ScanEye,
} from "lucide-react";

import PageHeader from "../components/PageHeader.jsx";
import AnalyzeInput from "../components/AnalyzeInput.jsx";
import AnalysisLoader from "../components/AnalysisLoader.jsx";
import TiltCard3D from "../components/TiltCard3D.jsx";

import {
  analyzeMessage,
  analyzeScreenshot,
} from "../api/analysisService.js";

import { saveRealAnalysis } from "../utils/historyStore.js";
import { useToast } from "../components/Toast.jsx";

const INSPECTION_SIGNALS = [
  {
    icon: Clock,
    title: "Urgency & Pressure",
    detail:
      "Detects countdown threats, account suspension warnings, and forced immediate action.",
  },
  {
    icon: KeyRound,
    title: "Credential & OTP Requests",
    detail:
      "Flags requests for PINs, passwords, CVV, or one-time passcodes.",
  },
  {
    icon: Link2,
    title: "Suspicious Links",
    detail:
      "Identifies shortened URLs and click-here lures without visiting external links.",
  },
  {
    icon: ShieldAlert,
    title: "Impersonation & Bait",
    detail:
      "Catches fake bank/KYC notices, prize claims, and upfront job-fee schemes.",
  },
];

export default function Analyze() {
  const [message, setMessage] = useState("");
  const [analysisMode, setAnalysisMode] = useState(null);

  const navigate = useNavigate();
  const pushToast = useToast();

  const isAnalyzing = analysisMode !== null;

  // Save history without allowing a history error
  // to prevent the result page from opening.
  function saveHistorySafely(result, type) {
    try {
      saveRealAnalysis(result, type);
    } catch (error) {
      console.error(
        "[CyberMind] Could not save analysis history:",
        error
      );
    }
  }

  // Navigate to the result page.
  function openResult(result, type) {
    if (!result || typeof result !== "object") {
      throw new Error("The backend returned an invalid result.");
    }

    if (result._source === "backend") {
      saveHistorySafely(result, type);
    }

    setAnalysisMode(null);

    navigate("/result", {
      state: { result },
    });
  }

  // Analyze text message.
  async function handleAnalyze() {
    if (!message.trim()) {
      pushToast("Please enter a message to analyze.", "error");
      return;
    }

    if (isAnalyzing) return;

    setAnalysisMode("message");

    try {
      console.log("[CyberMind] Starting message analysis...");

      const result = await analyzeMessage(message);

      console.log("[CyberMind] Message analysis result:", result);

      if (result._source === "mock") {
        pushToast(
          "Demo mode is enabled. This is sample data.",
          "error"
        );
      }

      openResult(result, "Message");
    } catch (error) {
      console.error(
        "[CyberMind] Message analysis error:",
        error
      );

      pushToast(
        error.message || "Analysis failed. Please try again.",
        "error"
      );

      setAnalysisMode(null);
    }
  }

  // Analyze screenshot.
  async function handleScreenshotAnalyze(file) {
    if (!file) {
      pushToast("Please select a screenshot first.", "error");
      return;
    }

    if (isAnalyzing) return;

    setAnalysisMode("screenshot");

    try {
      console.log("[CyberMind] Starting screenshot analysis...");

      const result = await analyzeScreenshot(file);

      console.log("[CyberMind] Screenshot analysis result:", result);

      openResult(result, "Screenshot");
    } catch (error) {
      console.error(
        "[CyberMind] Screenshot analysis error:",
        error
      );

      pushToast(
        error.message ||
          "Screenshot analysis failed. Please try again.",
        "error"
      );

      setAnalysisMode(null);
    }
  }

  return (
    <div className="container-page py-12 sm:py-14">
      <PageHeader
        eyebrow="Threat Workspace"
        title="Analyze Suspicious Content"
        description="Submit a suspicious message or upload a screenshot for text extraction and AI-assisted risk analysis."
      />

      <div className="grid gap-6 lg:grid-cols-[1.32fr_0.68fr] lg:items-start">
        <div>
          {isAnalyzing ? (
            <AnalysisLoader mode={analysisMode} />
          ) : (
            <AnalyzeInput
              value={message}
              onChange={setMessage}
              onAnalyze={handleAnalyze}
              onAnalyzeScreenshot={handleScreenshotAnalyze}
              isAnalyzing={isAnalyzing}
            />
          )}
        </div>

        <aside>
          <TiltCard3D className="p-6" intensity={4}>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyanx/15 text-cyanx">
                <ScanEye size={16} aria-hidden="true" />
              </span>

              <div>
                <h2 className="font-display text-base font-semibold text-ink">
                  What CyberMind Inspects
                </h2>

                <p className="text-[11px] text-ink-faint">
                  ML + Rule Indicator Coverage
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {INSPECTION_SIGNALS.map((sig) => {
                const Icon = sig.icon;

                return (
                  <div
                    key={sig.title}
                    className="flex items-start gap-3"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-raised text-signal-bright">
                      <Icon size={13} aria-hidden="true" />
                    </span>

                    <div>
                      <p className="text-xs font-semibold text-ink">
                        {sig.title}
                      </p>

                      <p className="mt-0.5 text-xs leading-relaxed text-ink-dim">
                        {sig.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </TiltCard3D>
        </aside>
      </div>
    </div>
  );
}
