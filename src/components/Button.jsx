import React from "react";

const VARIANT_CLASSES = {
  primary:
    "bg-gradient-to-r from-signal via-[#5268F8] to-cyber text-white shadow-[0_0_22px_-6px_rgba(61,127,255,0.65),inset_0_1px_0_rgba(255,255,255,0.2)] hover:brightness-110 active:scale-[0.99]",
  danger:
    "bg-alarm text-white hover:bg-[#DC2626] shadow-[0_0_18px_-6px_rgba(239,68,68,0.5)]",
  ghost:
    "bg-panel/60 text-ink border border-line hover:border-signal-bright/60 hover:bg-panel-raised/80 hover:text-white backdrop-blur-sm",
  subtle:
    "bg-panel-raised/80 text-ink-dim hover:text-ink border border-line hover:border-signal/40",
};

const SIZE_CLASSES = {
  sm: "px-3.5 py-1.5 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

/**
 * Shared button used across CyberMind AI. Keeping one component means every
 * call-to-action gets the same focus ring, sizing scale, and disabled state
 * for free.
 */
export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  icon: Icon,
  iconPosition = "left",
  className = "",
  children,
  ...props
}) {
  const classes = [
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium tracking-tight transition-all duration-200",
    "disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:brightness-100",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ].join(" ");

  return (
    <Component className={classes} {...props}>
      {Icon && iconPosition === "left" && <Icon size={16} strokeWidth={2} aria-hidden="true" />}
      {children}
      {Icon && iconPosition === "right" && <Icon size={16} strokeWidth={2} aria-hidden="true" />}
    </Component>
  );
}
