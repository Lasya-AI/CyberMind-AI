import React from "react";

const VARIANT_CLASSES = {
  primary:
    "bg-gradient-to-r from-cyanx via-signal to-cyber text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0",
  danger:
    "bg-alarm text-white hover:bg-[#DC2626] shadow-[0_0_20px_-6px_rgba(239,68,68,0.5)]",
  ghost:
    "bg-panel/70 text-ink border border-line hover:border-cyanx/60 hover:bg-panel-raised/85 hover:text-white backdrop-blur-md",
  subtle:
    "bg-panel-raised/80 text-ink-dim hover:text-ink border border-line hover:border-signal-bright/45",
};

const SIZE_CLASSES = {
  sm: "px-3.5 py-1.5 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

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
    "disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:brightness-100 disabled:hover:translate-y-0",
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
