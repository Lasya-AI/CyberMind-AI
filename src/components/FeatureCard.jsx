import React from "react";

export default function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="glass-card glass-card-hover group rounded-2xl border border-line p-6">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-signal-bright/25 bg-gradient-to-br from-signal/15 to-cyber/15 text-signal-bright transition-transform duration-300 group-hover:scale-105">
        <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
      </div>
      <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-dim">{description}</p>
    </div>
  );
}
