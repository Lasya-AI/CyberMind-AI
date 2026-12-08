import React from "react";

// Central place mapping a risk_level string to its color + label, so
// every component (Dashboard, History table, Result page, cards) stays in sync.
// Color mapping: Green = Low, Yellow = Medium, Orange = High, Red = Critical.
export const RISK_LEVELS = {
  low: {
    label: "Low Risk",
    shortLabel: "Low",
    color: "#22C55E",
    dot: "bg-safe",
    text: "text-safe",
    bg: "bg-safe/10",
    border: "border-safe/35",
  },
  medium: {
    label: "Medium Risk",
    shortLabel: "Medium",
    color: "#EAB308",
    dot: "bg-caution",
    text: "text-caution",
    bg: "bg-caution/10",
    border: "border-caution/35",
  },
  high: {
    label: "High Risk",
    shortLabel: "High",
    color: "#F97316",
    dot: "bg-risk-high",
    text: "text-risk-high",
    bg: "bg-risk-high/10",
    border: "border-risk-high/35",
  },
  critical: {
    label: "Critical Risk",
    shortLabel: "Critical",
    color: "#EF4444",
    dot: "bg-alarm",
    text: "text-alarm",
    bg: "bg-alarm/15",
    border: "border-alarm/45",
  },
};

export default function RiskBadge({ level = "low", size = "md" }) {
  const config = RISK_LEVELS[level] || RISK_LEVELS.low;
  const sizeClasses = size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${config.bg} ${config.text} ${config.border} ${sizeClasses}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} aria-hidden="true" />
      {config.label}
    </span>
  );
}
