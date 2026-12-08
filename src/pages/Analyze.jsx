import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader.jsx";
import AnalyzeInput from "../components/AnalyzeInput.jsx";
import AnalysisLoader from "../components/AnalysisLoader.jsx";
import {
  analyzeMessage,
  analyzeScreenshot,
} from "../api/analysisService.js";
import { saveRealAnalysis } from "../utils/historyStore.js";
import { useToast } from "../components/Toast.jsx";

export default function Analyze() {
  const [message, setMessage] = useState("");
  const [analysisMode, setAnalysisMode] = useState(null); // "message" | "screenshot" | null
  const navigate = useNavigate();
  const pushToast = useToast();
  const isAnalyzing = analysisMode !== null;

  async function handleAnalyze() {
    setAnalysisMode("message");
    try {
      const result = await analyzeMessage(message);
      if (result._source === "mock") {
        pushToast("Demo mode is on — this result is sample data, not a real analysis.", "error");
      } else if (result._source === "backend") {
        saveRealAnalysis(result, "Message");
      }
      navigate("/result", { state: { result } });
    } catch (error) {
      pushToast(error.message || "Analysis failed. Please try again.", "error");
      setAnalysisMode(null);
    }
  }

  async function handleScreenshotAnalyze(file) {
    setAnalysisMode("screenshot");
    try {
      const result = await analyzeScreenshot(file);
      if (result._source === "backend") {
        saveRealAnalysis(result, "Screenshot");
      }
      navigate("/result", { state: { result } });
    } catch (error) {
      pushToast(
        error.message || "Screenshot analysis failed. Please try again.",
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
        description="Submit a suspicious text message or upload a screenshot for OCR extraction and AI-assisted risk analysis."
      />

      <div className="max-w-3xl">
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
    </div>
  );
}
