import React from "react";
import TiltCard3D from "./TiltCard3D.jsx";

export default function FeatureCard({ icon: Icon, title, description }) {
  return (
    <TiltCard3D className="group p-6">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-cyanx/25 bg-gradient-to-br from-cyanx/15 via-signal/15 to-cyber/15 text-cyanx transition-transform duration-300 group-hover:scale-105">
        <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
      </div>
      <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-dim">{description}</p>
    </TiltCard3D>
  );
}
