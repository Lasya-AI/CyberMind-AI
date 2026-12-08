import React from "react";
import { AlertTriangle } from "lucide-react";

const SEVERITY_STYLES = {
  critical: {
    text: "text-alarm",
    badge: "border-alarm/40 bg-alarm/10 text-alarm",
    card: "border-alarm/25 hover:border-alarm/45",
  },
  high: {
    text: "text-risk-high",
    badge: "border-risk-high/40 bg-risk-high/10 text-risk-high",
    card: "border-risk-high/25 hover:border-risk-high/45",
  },
  medium: {
    text: "text-caution",
    badge: "border-caution/40 bg-caution/10 text-caution",
    card: "border-caution/25 hover:border-caution/45",
  },
  low: {
    text: "text-safe",
    badge: "border-safe/35 bg-safe/10 text-safe",
    card: "border-line hover:border-safe/40",
  },
};

/**
 * One detected scam indicator (urgency, credential request, etc.),
 * showing the icon, name, evidence text, optional description, and severity.
 */
export default function IndicatorCard({ label, evidence, severity = "medium", description }) {
  const style = SEVERITY_STYLES[severity] || SEVERITY_STYLES.medium;

  return (
    <div className={`glass-card flex gap-3.5 rounded-xl border p-4 transition-colors ${style.card}`}>
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-panel-raised ${style.text}`}>
        <AlertTriangle size={16} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-sm font-semibold text-ink">{label}</p>
          <span
            className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${style.badge}`}
          >
            {severity}
          </span>
        </div>
        <p className="mt-1.5 text-sm text-ink leading-relaxed">
          <span className="text-ink-faint">Evidence: </span>
          {evidence}
        </p>
        {description && (
          <p className="mt-1.5 text-xs leading-relaxed text-ink-dim">{description}</p>
        )}
      </div>
    </div>
  );
}
