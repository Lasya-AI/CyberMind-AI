import React from "react";

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line px-6 py-16 text-center">
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-panel-raised text-cyanx">
          <Icon size={21} strokeWidth={1.75} aria-hidden="true" />
        </div>
      )}
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      {description && <p className="max-w-md text-sm leading-relaxed text-ink-dim">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
