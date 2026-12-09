import React, { useEffect, useState } from "react";
import { RISK_LEVELS } from "./RiskBadge.jsx";

/**
 * Precision 3D-depth animated circular risk gauge (0–100).
 * Animates smoothly from 0 to `score` on mount and pairs color with
 * numeric score + text label for accessibility.
 */
export default function RiskMeter({ score = 0, level = "low" }) {
  const safeTarget = Math.max(0, Math.min(100, Number(score) || 0));
  const [animatedScore, setAnimatedScore] = useState(0);
  const config = RISK_LEVELS[level] || RISK_LEVELS.low;

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setAnimatedScore(safeTarget);
      return undefined;
    }

    setAnimatedScore(0);
    const start = performance.now();
    const duration = 1100;
    let frame;

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * safeTarget));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [safeTarget]);

  const size = 230;
  const center = size / 2;
  const radius = 84;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.max(0, Math.min(animatedScore, 100)) / 100;
  const dashOffset = circumference * (1 - progressRatio);
  const arcColor = config.color;

  // Radial dial tick marks
  const ticks = Array.from({ length: 24 }, (_, idx) => {
    const angle = (idx / 24) * Math.PI * 2;
    const r1 = radius + 16;
    const r2 = idx % 6 === 0 ? radius + 22 : radius + 19;
    return {
      x1: center + r1 * Math.cos(angle),
      y1: center + r1 * Math.sin(angle),
      x2: center + r2 * Math.cos(angle),
      y2: center + r2 * Math.sin(angle),
      major: idx % 6 === 0,
    };
  });

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center">
        {/* Ambient tier-matched volumetric glow */}
        <div
          className="pointer-events-none absolute inset-7 rounded-full opacity-30 blur-2xl transition-colors duration-500"
          style={{ backgroundColor: arcColor }}
          aria-hidden="true"
        />

        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="relative -rotate-90"
          role="img"
          aria-label={`Risk score ${safeTarget} out of 100, ${config.label}`}
        >
          {/* Outer tick dial */}
          {ticks.map((t, idx) => (
            <line
              key={idx}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.major ? "rgba(148,163,184,0.4)" : "rgba(148,163,184,0.16)"}
              strokeWidth={t.major ? "1.6" : "1"}
              strokeLinecap="round"
            />
          ))}

          {/* Inner recessed ring */}
          <circle
            cx={center}
            cy={center}
            r={radius - 15}
            fill="rgba(4, 7, 17, 0.55)"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="1"
          />

          {/* Track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#162038"
            strokeWidth={strokeWidth}
          />

          {/* Animated progress ring */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={arcColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              filter: `drop-shadow(0 0 12px ${arcColor}77)`,
              transition: "stroke 0.35s ease",
            }}
          />
        </svg>

        {/* Center score readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-faint">
            Risk Index
          </span>
          <p className="mt-1 font-display text-4xl font-bold tabular-nums text-ink">
            {animatedScore}
            <span className="text-base font-medium text-ink-faint">/100</span>
          </p>
          <span className={`mt-1 text-xs font-semibold uppercase tracking-wider ${config.text}`}>
            {config.label}
          </span>
        </div>
      </div>

      {/* 4-tier color legend */}
      <div className="mt-5 grid w-full max-w-xs grid-cols-4 gap-1.5 text-center text-[11px]">
        <div className="flex flex-col items-center gap-1">
          <span className="h-1.5 w-full rounded-full bg-safe/85" />
          <span className="text-ink-faint">Low</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="h-1.5 w-full rounded-full bg-caution/85" />
          <span className="text-ink-faint">Medium</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="h-1.5 w-full rounded-full bg-risk-high/85" />
          <span className="text-ink-faint">High</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="h-1.5 w-full rounded-full bg-alarm/85" />
          <span className="text-ink-faint">Critical</span>
        </div>
      </div>
    </div>
  );
}
