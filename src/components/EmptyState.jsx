import React from "react";

/**
 * Shown whenever a list or panel has nothing to display yet
 * (e.g. no history, no search matches). Treats emptiness as an
 * invitation to act, per the interface's own voice — not an apology.
 */
export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-panel/40 px-6 py-16 text-center">
      {Icon && (
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-panel-raised text-ink-faint">
          <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
        </div>
      )}
      <p className="font-display text-lg text-ink">{title}</p>
      {description && <p className="max-w-sm text-sm text-ink-dim">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
