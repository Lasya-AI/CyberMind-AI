import React from "react";
import { ScanSearch, BrainCircuit, Radar, GaugeCircle, ShieldCheck, Lock } from "lucide-react";

const PIPELINE = [
  { icon: ScanSearch, label: "Message & OCR Input", detail: "Text normalization & image extraction" },
  { icon: BrainCircuit, label: "ML Classification", detail: "TF-IDF + Logistic Regression model" },
  { icon: Radar, label: "Signal Detection", detail: "Urgency, links, OTP & credential rules" },
  { icon: GaugeCircle, label: "Risk Scoring", detail: "Deterministic 0–100 severity index" },
  { icon: ShieldCheck, label: "Explainable Protection", detail: "Plain-language evidence & next steps" },
];

/**
 * Glowing cybersecurity illustration combining a subtle neural-shield SVG
 * emblem with the live CyberMind analysis pipeline.
 */
export default function CyberIllustration() {
  return (
    <div className="relative">
      {/* Outer glow aura */}
      <div
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-signal/20 via-cyber/15 to-purple-500/15 blur-2xl"
        aria-hidden="true"
      />

      <div className="glass-card relative overflow-hidden rounded-2xl border border-signal/25 p-6 sm:p-7">
        {/* Subtle animated scan beam */}
        <div
          className="animate-cm-scan pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-signal/10 to-transparent"
          aria-hidden="true"
        />

        {/* Header bar with glowing shield emblem */}
        <div className="mb-6 flex items-center justify-between border-b border-line/70 pb-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-signal-bright/30 bg-gradient-to-br from-signal/20 to-cyber/20 text-signal-bright shadow-glow-sm">
              <Lock size={18} aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-ink">
                Detection Architecture
              </p>
              <p className="font-mono text-[11px] text-ink-faint">
                NLP · ML · Rule Engine · Explainability
              </p>
            </div>
          </div>

          {/* Decorative glowing radar pulse */}
          <svg width="46" height="46" viewBox="0 0 46 46" className="shrink-0" aria-hidden="true">
            <defs>
              <linearGradient id="cmRadarGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>
            <circle cx="23" cy="23" r="20" fill="none" stroke="rgba(96,165,250,0.22)" strokeWidth="1" />
            <circle cx="23" cy="23" r="13" fill="none" stroke="rgba(139,92,246,0.28)" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="23" cy="23" r="4" fill="url(#cmRadarGrad)" />
          </svg>
        </div>

        {/* Real 5-stage pipeline */}
        <div className="flex flex-col gap-0">
          {PIPELINE.map((step, index) => {
            const Icon = step.icon;
            const isLast = index === PIPELINE.length - 1;
            return (
              <div key={step.label}>
                <div className="group flex items-center gap-3.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/[0.02]">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-raised/90 text-signal-bright transition-colors group-hover:border-signal-bright/40 group-hover:text-white">
                    <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-medium text-ink">{step.label}</p>
                    <p className="text-xs text-ink-faint">{step.detail}</p>
                  </div>
                  <span className="font-mono text-[10px] text-ink-faint">0{index + 1}</span>
                </div>
                {!isLast && (
                  <div
                    className="ml-[26px] h-4 w-px bg-gradient-to-b from-signal/50 via-cyber/40 to-transparent"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
