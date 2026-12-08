import React from "react";

/**
 * Consistent heading block used at the top of internal pages
 * (Dashboard, Analyze, History, About). Landing has its own Hero instead.
 */
export default function PageHeader({ eyebrow, title, description }) {
  return (
    <div className="mb-10 animate-fade-up">
      {eyebrow && (
        <p className="mb-2.5 font-mono text-xs font-medium uppercase tracking-[0.2em] text-signal-bright">
          {eyebrow}
        </p>
      )}
      <h1 className="font-display text-3xl font-bold tracking-tight text-gradient-cyber sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-dim sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
