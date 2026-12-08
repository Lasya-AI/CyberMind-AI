import React, { useEffect, useState } from "react";
import { Check, Loader2, ShieldHalf } from "lucide-react";

const STAGES = [
  { id: "read", label: "Reading submitted content", targetPct: 18 },
  { id: "extract", label: "Extracting text", targetPct: 38 },
  { id: "indicators", label: "Detecting suspicious indicators", targetPct: 62 },
  { id: "risk", label: "Calculating risk", targetPct: 82 },
  { id: "prepare", label: "Preparing the final result", targetPct: 94 },
];

export default function AnalysisLoader({ mode = "message" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const stageIntervalMs = mode === "screenshot" ? 1300 : 480;
    const stageTimer = setInterval(() => {
      setActiveIndex((prev) => Math.min(prev + 1, STAGES.length - 1));
    }, stageIntervalMs);

    return () => clearInterval(stageTimer);
  }, [mode]);

  useEffect(() => {
    const cap = STAGES[activeIndex]?.targetPct ?? 94;
    const tick = setInterval(() => {
      setProgress((prev) => {
        if (prev >= cap) return prev;
        return Math.min(cap, prev + 1);
      });
    }, mode === "screenshot" ? 85 : 35);

    return () => clearInterval(tick);
  }, [activeIndex, mode]);

  return (
    <div className="glass-card relative overflow-hidden rounded-2xl border border-signal/30 p-7 sm:p-8">
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br from-signal/20 to-cyber/20 blur-2xl"
        aria-hidden="true"
      />

      <div className="relative flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-signal-bright/30 bg-gradient-to-br from-signal/20 to-cyber/20 text-signal-bright">
            <ShieldHalf size={19} aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-lg font-semibold text-ink">
              {mode === "screenshot" ? "Scanning Screenshot..." : "Analyzing Content..."}
            </p>
            <p className="text-xs text-ink-dim">
              Waiting for live FastAPI analysis response
            </p>
          </div>
        </div>

        <span className="font-mono text-xl font-semibold tabular-nums text-gradient-accent">
          {progress}%
        </span>
      </div>

      {/* Smooth progress bar */}
      <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-panel-raised">
        <div
          className="h-full rounded-full bg-gradient-to-r from-signal via-[#6366F1] to-cyber transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Stage list */}
      <ul className="mt-6 space-y-3.5" aria-live="polite">
        {STAGES.map((stage, index) => {
          const isDone = index < activeIndex;
          const isActive = index === activeIndex;
          return (
            <li key={stage.id} className="flex items-center gap-3 text-sm">
              <span
                className={[
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                  isDone && "border-safe/60 bg-safe/15 text-safe",
                  isActive && "border-signal-bright bg-signal/15 text-signal-bright",
                  !isDone && !isActive && "border-line text-ink-faint",
                ].join(" ")}
              >
                {isDone ? (
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                ) : isActive ? (
                  <Loader2 size={12} className="animate-spin" aria-hidden="true" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-ink-faint" />
                )}
              </span>
              <span className={isDone || isActive ? "font-medium text-ink" : "text-ink-faint"}>
                {stage.label}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 border-t border-line/70 pt-4 text-[11px] text-ink-faint">
        Visual progress indicator — final verdict and score appear only after the backend returns real results.
      </p>
    </div>
  );
}
