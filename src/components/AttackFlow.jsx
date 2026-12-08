
import React from "react";
import { ArrowDown, GitBranch } from "lucide-react";

/**
 * Possible Attack Flow
 * Responsive grid layout with clearly separated steps.
 */
export default function AttackFlow({ steps }) {
  if (!Array.isArray(steps) || steps.length === 0) return null;

  return (
    <div className="glass-card min-w-0 w-full rounded-2xl border border-line p-5 sm:p-6">
      {/* Header */}
      <div className="mb-5 flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyber/15 text-cyber">
          <GitBranch size={16} aria-hidden="true" />
        </span>

        <h3 className="font-display text-base font-semibold text-ink">
          Possible Attack Flow
        </h3>
      </div>

      {/* Responsive steps */}
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;

          return (
            <div
              key={`${step}-${index}`}
              className={`relative flex min-w-0 min-h-[100px] flex-col justify-center rounded-xl border p-4 ${
                isLast
                  ? "border-alarm/50 bg-alarm/10"
                  : "border-line bg-panel-raised/85"
              }`}
            >
              {/* Step number */}
              <span
                className={`mb-2 font-mono text-[10px] font-semibold tracking-wider ${
                  isLast ? "text-alarm" : "text-ink-faint"
                }`}
              >
                STEP {String(index + 1).padStart(2, "0")}
              </span>

              {/* Step description */}
              <p
                className={`min-w-0 break-words text-sm font-semibold leading-relaxed ${
                  isLast ? "text-alarm" : "text-ink"
                }`}
              >
                {step}
              </p>

              {/* Final step indicator */}
              {isLast && (
                <span className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-alarm">
                  Potential outcome
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Explanation */}
      <p className="mt-4 text-[11px] leading-relaxed text-ink-faint">
        This illustrates a possible sequence of events, not a confirmed
        prediction of what will happen.
      </p>
    </div>
  );
}
