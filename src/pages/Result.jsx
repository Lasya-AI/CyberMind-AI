
import React from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";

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
  switch (String(verdict || "").toLowerCase()) {
    case "scam":
      return {
        label: "SCAM",
        headline: "Scam Threat Detected",
        badgeText: "Verdict: SCAM",
        icon: ShieldOff,
        toneClass: "bg-alarm/15 text-alarm border-alarm/35",
        eyebrowClass: "text-alarm",
      };

    case "suspicious":
      return {
        label: "SUSPICIOUS",
        headline: "Suspicious Content Flagged",
        badgeText: "Verdict: SUSPICIOUS",
        icon: ShieldAlert,
        toneClass: "bg-risk-high/15 text-risk-high border-risk-high/35",
        eyebrowClass: "text-risk-high",
      };

    case "likely_safe":
    case "legitimate":
    default:
      return {
        label: "LIKELY SAFE",
        headline: "Likely Safe Content",
        badgeText: "Verdict: LIKELY SAFE",
        icon: ShieldCheck,
        toneClass: "bg-safe/15 text-safe border-safe/35",
        eyebrowClass: "text-safe",
      };
  }
}


export default function Result() {
  const location = useLocation();
  const navigate = useNavigate();

  const result = location.state?.result;

  // Handle missing or invalid navigation data gracefully.
  if (
    !result ||
    typeof result !== "object" ||
    !result.verdict
  ) {
    return (
      <div className="container-page min-w-0 w-full py-14">
        <EmptyState
          icon={ShieldOff}
          title="No analysis to show yet"
          description="Your analysis result is unavailable. Please submit a message or upload a screenshot to generate a new risk assessment."
          action={
            <Button as={Link} to="/analyze">
              Go to Analyze
            </Button>
          }
        />
      </div>
    );
  }

  // Safely normalize backend response fields.
  const verdict = String(result.verdict).toLowerCase();

  const verdictInfo = getVerdictDisplay(verdict);
  const VerdictIcon = verdictInfo.icon;

  const riskScore = Math.max(
    0,
    Math.min(100, Number(result.risk_score) || 0)
  );

  const confidenceValue = Number(result.confidence);

  const confidencePct = Math.round(
    Math.max(
      0,
      Math.min(
        100,
        Number.isFinite(confidenceValue)
          ? confidenceValue * 100
          : 0
      )
    )
  );

  const indicators = Array.isArray(result.indicators)
    ? result.indicators
    : [];

  const attackFlow = Array.isArray(result.attack_flow)
    ? result.attack_flow
    : [];

  const recommendedActions = Array.isArray(
    result.recommended_actions
  )
    ? result.recommended_actions
    : [];

  const categoryLabel =
    result.category_label || "Unclassified Scam Pattern";

  const category =
    result.category || "unclassified";

  const isScamOrSuspicious =
    verdict === "scam" || verdict === "suspicious";

  const riskLevel = String(result.risk_level || "low").toLowerCase();


  return (
    <main className="container-page box-border min-w-0 w-full max-w-full overflow-x-clip py-10 sm:py-14">

      {/* ==========================================
          VERDICT HEADER
      ========================================== */}

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-8 flex min-w-0 flex-wrap items-start justify-between gap-4"
      >
        <div className="flex min-w-0 items-start gap-3.5">
          <span
            className={`mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${verdictInfo.toneClass}`}
          >
            <VerdictIcon size={22} aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider ${verdictInfo.toneClass}`}
              >
                {verdictInfo.label}
              </span>

              {result._source === "mock" && (
                <span className="rounded-full border border-caution/40 bg-caution/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-caution">
                  Demo Sample
                </span>
              )}
            </div>

            <h1 className="mt-1.5 break-words font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {categoryLabel}
            </h1>

            <p className="mt-1 text-sm text-ink-dim">
              {verdictInfo.headline}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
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
      </motion.section>


      {/* ==========================================
          MAIN RISK ASSESSMENT
      ========================================== */}

      <section className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">

        {/* RISK METER */}

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="glass-card flex min-w-0 flex-col justify-between rounded-2xl border border-line p-5 sm:p-7"
        >
          <div className="flex min-w-0 flex-col items-center">
            <RiskMeter
              score={riskScore}
              level={riskLevel}
            />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <RiskBadge level={riskLevel} />

              <span className="rounded-full border border-line bg-panel-raised px-3 py-1 text-xs font-medium text-ink-dim">
                {verdictInfo.badgeText}
              </span>
            </div>
          </div>

          {/* MODEL CONFIDENCE */}

          <div className="mt-6 min-w-0 rounded-xl border border-line/80 bg-hull/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-ink">
                <Cpu
                  size={14}
                  className="text-cyanx"
                  aria-hidden="true"
                />
                ML Model Confidence
              </span>

              <span className="font-mono text-sm font-semibold tabular-nums text-cyanx">
                {confidencePct}%
              </span>
            </div>

            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-panel-raised">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${confidencePct}%` }}
                transition={{
                  duration: 0.75,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="h-full rounded-full bg-gradient-to-r from-cyanx via-signal to-cyber"
              />
            </div>

            <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-faint">
              <Info
                size={12}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />

              <span>
                Model confidence measures classifier certainty
                on its predicted class, separate from the
                0–100 heuristic Risk Score.
              </span>
            </p>
          </div>
        </motion.div>


        {/* EXPLANATION AND METADATA */}

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex min-w-0 flex-col gap-6"
        >
          <ExplanationCard
            explanation={
              result.explanation ||
              "No additional explanation is available."
            }
          />

          {/* CATEGORY AND MODEL */}

          <div className="glass-card grid min-w-0 grid-cols-1 gap-4 rounded-2xl border border-line p-5 sm:grid-cols-2">

            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ink-faint">
                <Tag size={12} aria-hidden="true" />
                Scam Category
              </p>

              <p className="mt-1 break-words font-display text-sm font-semibold text-ink">
                {categoryLabel}
              </p>

              <p className="break-words font-mono text-[11px] text-ink-faint">
                {category}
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


          {/* OCR EXTRACTED TEXT */}

          {result.extracted_text && (
            <div className="glass-card min-w-0 rounded-2xl border border-line p-5">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyanx">
                <FileText size={14} aria-hidden="true" />
                Extracted Screenshot Text (OCR)
              </div>

              <p className="max-h-36 overflow-y-auto break-words rounded-lg border border-line bg-hull/80 p-3 font-mono text-xs leading-relaxed text-ink-dim">
                {result.extracted_text}
              </p>
            </div>
          )}


          {/* DISCLAIMER */}

          {result.disclaimer && (
            <p className="min-w-0 break-words rounded-xl border border-line/70 bg-panel/45 px-4 py-3 text-xs leading-relaxed text-ink-faint">
              {result.disclaimer}
            </p>
          )}
        </motion.div>
      </section>


      {/* ==========================================
          DETECTED INDICATORS
      ========================================== */}

      {indicators.length > 0 && (
        <section className="mt-8 min-w-0">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">
            Detected Indicators &amp; Evidence
          </h2>

          <div className="grid min-w-0 grid-cols-1 gap-3.5 sm:grid-cols-2">
            {indicators.map((indicator, index) => (
              <motion.div
                key={indicator.name || indicator.label || index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.05,
                }}
                className="min-w-0"
              >
                <IndicatorCard
                  label={indicator.label || indicator.name || "Indicator"}
                  evidence={indicator.evidence || "Evidence not provided"}
                  severity={indicator.severity || "medium"}
                  description={indicator.description}
                />
              </motion.div>
            ))}
          </div>
        </section>
      )}


      {/* ==========================================
          ATTACK FLOW + SAFETY RECOMMENDATIONS
          Responsive layout to prevent overlap.
      ========================================== */}

      <section className="mt-8 grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-2">

        {/* ATTACK FLOW */}

        {attackFlow.length > 0 && (
          <div className="min-w-0 w-full max-w-full">
            <AttackFlow steps={attackFlow} />
          </div>
        )}

        {/* SAFETY RECOMMENDATIONS */}

        <div className="min-w-0 w-full max-w-full">
          <SafetyRecommendation
            headline={
              isScamOrSuspicious
                ? "Exercise caution — do not click links or share sensitive details."
                : undefined
            }
            actions={recommendedActions}
          />
        </div>
      </section>


      {/* ==========================================
          END OF RESULT
      ========================================== */}

    </main>
  );
}
