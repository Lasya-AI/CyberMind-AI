import React from "react";

/**
 * Subtle ambient cyber atmosphere shared across internal pages so the entire
 * app feels cohesive without distracting motion or visual clutter.
 */
export default function AmbientBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0 bg-grid opacity-55"
        style={{
          maskImage: "radial-gradient(ellipse at 50% 25%, black 20%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 25%, black 20%, transparent 78%)",
        }}
      />
      <div className="animate-cm-orb absolute -left-32 top-10 h-[26rem] w-[26rem] rounded-full bg-cyanx/[0.06] blur-[120px]" />
      <div className="animate-cm-orb absolute -right-28 top-1/3 h-[28rem] w-[28rem] rounded-full bg-cyber/[0.08] blur-[130px] [animation-delay:-6s]" />
    </div>
  );
}
