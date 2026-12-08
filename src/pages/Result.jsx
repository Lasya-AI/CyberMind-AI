
import React from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  ShieldOff,
  ShieldCheck,
  ShieldAlert,
  RotateCcw,
  LayoutDashboard,
  Cpu,
  Tag,
  FileText,
  Info,
} from "lucide-react";

import RiskMeter from "../components/RiskMeter.jsx";
import RiskBadge from "../components/RiskBadge.jsx";
import IndicatorCard from "../components/IndicatorCard.jsx";
import ExplanationCard from "../components/ExplanationCard.jsx";
import AttackFlow from "../components/AttackFlow.jsx";
import SafetyRecommendation from "../components/SafetyRecommendation.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Button from "../components/Button.jsx";

function getVerdictDisplay(verdict) {
  if (verdict === "scam") {
    return {
      label: "Scam Detected",
      badgeText: "Verdict: Scam",
      icon: ShieldOff,
      toneClass: "bg-alarm/15 text-alarm border-alarm/30",
      eyebrowClass: "text-alarm",
    };
  }

  if (verdict === "suspicious") {
    return {
      label: "Suspicious Content",
      badgeText: "Verdict: Suspicious",
      icon: ShieldAlert,
      toneClass: "bg-risk-high/15 text-risk-high border-risk-high/30",
      eyebrowClass: "text-risk-high",
    };
  }

  return {
    label: "Legitimate / Likely Safe",
    badgeText: "Verdict: Legitimate",
    icon: ShieldCheck,
    toneClass: "bg-safe/15 text-safe border-safe/30",
    eyebrowClass: "text-safe",
  };
}

export default function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;

  if (!result) {
    return (
      <div className="container-page py-14">
        <EmptyState
          icon={ShieldOff}
          title="No analysis to show yet"
          description="Analyze a message or screenshot first to inspect its risk assessment here."
          action={
            <Button as={Link} to="/analyze">
              Go to Analyze
            </Button>
          }
        />
      </div>
    );
  }

  const verdictInfo = getVerdictDisplay(result.verdict);
  const VerdictIcon = verdictInfo.icon;

  const isScamOrSuspicious =
    result.verdict === "scam" || result.verdict === "suspicious";

  const confidencePct = Math.round(
    Math.max(0, Math.min(1, Number(result.confidence ?? 0))) * 100
  );

  const indicators = Array.isArray(result.indicators)
    ? result.indicators
    : [];

  const attackFlow = Array.isArray(result.attack_flow)
    ? result.attack_flow
    : [];

  const recommendedActions = Array.isArray(result.recommended_actions)
    ? result.recommended_actions
    : [];

  return (
    <div className="container-page min-w-0 py-10 sm:py-14">

      {/* Top Verdict Header */}
      <div className="mb-8 flex min-w-0 flex-wrap items-start justify-between gap-4 animate-fade-up">

        <div className="flex min-w-0 items-start gap-3.5">
          <span
            className={`mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${verdictInfo.toneClass}`}
          >
            <VerdictIcon size={22} aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p
                className={`text-xs font-semibold uppercase tracking-wider ${verdictInfo.eyebrowClass}`}
              >
                {verdictInfo.label}
              </p>

              {result._source === "mock" && (
                <span className="rounded-full border border-caution/40 bg-caution/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-caution">
                  Demo Sample
                </span>
              )}
            </div>

            <h1 className="mt-1 break-words font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {result.category_label}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            as={Link}
            to="/dashboard"
            variant="ghost"
            size="sm"
            icon={LayoutDashboard}
          >
            Dashboard
          </Button>

          <Button
            variant="primary"
            size="sm"
            icon={RotateCcw}
            onClick={() => navigate("/analyze")}
          >
            Analyze Another
          </Button>
        </div>
      </div>

      {/* Main Assessment */}
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[0.88fr_1.12fr]">

        {/* Left: Risk Meter and Confidence */}
        <div className="glass-card flex min-w-0 flex-col justify-between rounded-2xl border border-line p-5 sm:p-7">
          <div className="flex flex-col items-center">
            <RiskMeter
              score={result.risk_score}
              level={result.risk_level}
            />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <RiskBadge level={result.risk_level} />

              <span className="rounded-full border border-line bg-panel-raised px-3 py-1 text-xs font-medium text-ink-dim">
                {verdictInfo.badgeText}
              </span>
            </div>
          </div>

          {/* Model Confidence */}
          <div className="mt-6 min-w-0 rounded-xl border border-line/80 bg-hull/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-ink">
                <Cpu
                  size={14}
                  className="text-signal-bright"
                  aria-hidden="true"
                />
                ML Model Confidence
              </span>

              <span className="font-mono text-sm font-semibold tabular-nums text-signal-bright">
                {confidencePct}%
              </span>
            </div>

            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-panel-raised">
              <div
                className="h-full rounded-full bg-gradient-to-r from-signal to-cyber transition-all duration-700"
                style={{ width: `${confidencePct}%` }}
              />
            </div>

            <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-faint">
              <Info
                size={12}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />

              <span>
                Model confidence measures classifier certainty on its
                predicted class, separate from the 0–100 heuristic Risk
                Score above.
              </span>
            </p>
          </div>
        </div>

        {/* Right: Explanation and Metadata */}
        <div className="flex min-w-0 flex-col gap-6">
          <ExplanationCard explanation={result.explanation} />

          {/* Scam Category and Pipeline Information */}
          <div className="glass-card grid min-w-0 grid-cols-1 gap-4 rounded-2xl border border-line p-5 sm:grid-cols-2">

            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ink-faint">
                <Tag size={12} aria-hidden="true" />
                Scam Category
              </p>

              <p className="mt-1 break-words font-display text-sm font-semibold text-ink">
                {result.category_label}
              </p>

              <p className="break-words font-mono text-[11px] text-ink-faint">
                {result.category}
              </p>
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-faint">
                Analysis Engine
              </p>

              <p className="mt-1 break-words font-mono text-sm font-medium text-ink">
                {result.model_version || "tfidf-logistic-v1"}
              </p>

              <p className="text-[11px] text-ink-faint">
                {indicators.length} indicator
                {indicators.length === 1 ? "" : "s"} triggered
              </p>
            </div>
          </div>

          {/* Optional OCR Extracted Text */}
          {result.extracted_text && (
            <div className="glass-card min-w-0 rounded-2xl border border-line p-5">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-signal-bright">
                <FileText size={14} aria-hidden="true" />
                Extracted Screenshot Text (OCR)
              </div>

              <p className="max-h-36 overflow-y-auto break-words rounded-lg border border-line bg-hull/80 p-3 font-mono text-xs leading-relaxed text-ink-dim">
                {result.extracted_text}
              </p>
            </div>
          )}

          {/* Disclaimer */}
          <p className="min-w-0 break-words rounded-xl border border-line/70 bg-panel/45 px-4 py-3 text-xs leading-relaxed text-ink-faint">
            {result.disclaimer}
          </p>
        </div>
      </div>

      {/* Warning Indicators */}
      {indicators.length > 0 && (
        <div className="mt-8 min-w-0">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">
            Detected Indicators &amp; Evidence
          </h2>

          <div className="grid min-w-0 grid-cols-1 gap-3.5 sm:grid-cols-2">
            {indicators.map((indicator, index) => (
              <IndicatorCard
                key={indicator.name || index}
                label={indicator.label}
                evidence={indicator.evidence}
                severity={indicator.severity}
                description={indicator.description}
              />
            ))}
          </div>
        </div>
      )}

      {/* Attack Flow and Safety Recommendations */}
      <div className="mt-8 grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-2">

        {attackFlow.length > 0 && (
          <div className="min-w-0 w-full">
            <AttackFlow steps={attackFlow} />
          </div>
        )}

        <div className="min-w-0 w-full">
          <SafetyRecommendation
            headline={
              isScamOrSuspicious
                ? "Exercise caution — do not click links or share sensitive details."
                : undefined
            }
            actions={recommendedActions}
          />
        </div>
      </div>
    </div>
  );
}
