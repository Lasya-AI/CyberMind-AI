import React, { useEffect } from "react";
import { X } from "lucide-react";

/**
 * Minimal accessible modal dialog. Used by the Safety Checklist button on
 * the Result page. Closes on Escape and on backdrop click.
 */
export default function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 backdrop-blur-sm px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-line bg-panel p-6 shadow-2xl animate-fade-up"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="modal-title" className="font-display text-lg font-semibold">
            {title}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-md p-1 text-ink-faint hover:text-ink hover:bg-panel-raised transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        <div className="text-sm text-ink-dim leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
