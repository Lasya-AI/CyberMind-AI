import React, { useEffect, useState, useCallback, createContext, useContext } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

const ToastContext = createContext(null);

/**
 * App-wide toast notifications. Wrap the app in <ToastProvider> once
 * (done in App.jsx) and call useToast() anywhere to push a message.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const pushToast = useCallback((message, tone = "success") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, tone }]);
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const dismiss = (id) => setToasts((current) => current.filter((toast) => toast.id !== id));

  return (
    <ToastContext.Provider value={pushToast}>
      {children}
      <div
        className="fixed bottom-5 right-5 z-[60] flex w-80 max-w-[90vw] flex-col gap-2"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex items-center gap-2.5 rounded-lg border border-line bg-panel-raised px-4 py-3 text-sm shadow-xl animate-fade-up"
          >
            {toast.tone === "success" ? (
              <CheckCircle2 size={16} className="shrink-0 text-safe" />
            ) : (
              <AlertCircle size={16} className="shrink-0 text-alarm" />
            )}
            <span className="flex-1 text-ink">{toast.message}</span>
            <button
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-ink-faint hover:text-ink"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
