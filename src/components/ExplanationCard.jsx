import React from "react";
import { Sparkles } from "lucide-react";

export default function ExplanationCard({ explanation }) {
  return (
    <div className="glass-card relative overflow-hidden rounded-2xl border border-signal/30 p-6">
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-signal/15 to-cyber/15 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative mb-3 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-signal/15 text-signal-bright">
          <Sparkles size={16} aria-hidden="true" />
        </span>
        <h3 className="font-display text-base font-semibold text-ink">
          Why CyberMind Flagged This
        </h3>
      </div>
      <p className="relative text-sm leading-relaxed text-ink-dim">{explanation}</p>
    </div>
  );
}
