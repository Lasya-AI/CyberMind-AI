import React from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, GitBranch } from "lucide-react";

/**
 * "Possible Attack Flow" — animated connected nodes showing how a scam
 * escalates from initial contact to potential impact.
 */
export default function AttackFlow({ steps }) {
  if (!steps || steps.length === 0) return null;

  return (
    <div className="glass-card rounded-2xl border border-line p-6">
      <div className="mb-5 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyber/15 text-cyber">
          <GitBranch size={16} aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-display text-base font-semibold text-ink">Possible Attack Flow</h3>
          <p className="text-xs text-ink-faint">Sequence of social-engineering escalation</p>
        </div>
      </div>

      {/* Desktop: animated connected horizontal nodes */}
      <div className="hidden md:flex md:items-stretch md:justify-between md:gap-1.5">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          return (
            <React.Fragment key={`${step}-${index}`}>
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className={`relative flex flex-1 flex-col items-center justify-center rounded-xl border px-3 py-3.5 text-center text-xs font-medium leading-snug ${
                  isLast
                    ? "border-alarm/55 bg-alarm/12 text-alarm shadow-[0_0_24px_-8px_rgba(239,68,68,0.45)]"
                    : "border-line bg-panel-raised/85 text-ink hover:border-cyanx/40 transition-colors"
                }`}
              >
                <span className="mb-1 font-mono text-[10px] text-ink-faint">
                  0{index + 1}
                </span>
                <span>{step}</span>
              </motion.div>

              {!isLast && (
                <div className="relative flex w-7 shrink-0 items-center justify-center">
                  <div className="relative h-px w-full overflow-hidden bg-line">
                    <div className="animate-cm-flow h-full w-1/2 bg-gradient-to-r from-transparent via-cyanx to-transparent" />
                  </div>
                  <ArrowRight size={13} className="absolute text-cyanx/80" aria-hidden="true" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Mobile: animated connected vertical nodes */}
      <div className="flex flex-col items-stretch gap-2 md:hidden">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          return (
            <React.Fragment key={`${step}-${index}`}>
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.06 }}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-sm font-medium ${
                  isLast
                    ? "border-alarm/55 bg-alarm/12 text-alarm"
                    : "border-line bg-panel-raised/85 text-ink"
                }`}
              >
                <span className="font-mono text-xs text-ink-faint">0{index + 1}</span>
                <span>{step}</span>
              </motion.div>
              {!isLast && (
                <div className="flex justify-center text-cyanx/70">
                  <ArrowDown size={15} aria-hidden="true" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
