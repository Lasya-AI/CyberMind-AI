import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { History as HistoryIcon, Loader2, Database, Trash2, Eye, ArrowRight } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import HistoryTable from "../components/HistoryTable.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Button from "../components/Button.jsx";
import { fetchHistory } from "../api/analysisService.js";
import { getRealHistory, clearRealHistory } from "../utils/historyStore.js";

export default function History() {
  const navigate = useNavigate();
  const [realEntries, setRealEntries] = useState(() => getRealHistory());
  const [demoEntries, setDemoEntries] = useState(null);
  const [showDemo, setShowDemo] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);

  useEffect(() => {
    setRealEntries(getRealHistory());
  }, []);

  useEffect(() => {
    if (!showDemo || demoEntries !== null) return;
    let isMounted = true;
    setIsLoadingDemo(true);
    fetchHistory().then((data) => {
      if (isMounted) {
        setDemoEntries(data);
        setIsLoadingDemo(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [showDemo, demoEntries]);

  function handleClearReal() {
    clearRealHistory();
    setRealEntries([]);
  }

  function handleOpenEntry(entry) {
    if (entry?.result) {
      navigate("/result", { state: { result: entry.result } });
    }
  }

  const activeEntries = showDemo ? demoEntries || [] : realEntries;

  return (
    <div className="container-page py-12 sm:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader
          eyebrow="Past Activity"
          title="Analysis History"
          description="Review your real backend scan results or optionally inspect demo sample entries."
        />

        <div className="mb-10 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowDemo((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-panel/75 px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-signal-bright/50"
          >
            <Eye size={13} aria-hidden="true" />
            {showDemo ? "View Real Analyses" : "View Demo Samples"}
          </button>

          {!showDemo && realEntries.length > 0 && (
            <button
              type="button"
              onClick={handleClearReal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-panel/75 px-3.5 py-2 text-xs font-medium text-ink-dim transition-colors hover:border-alarm/50 hover:text-alarm"
            >
              <Trash2 size={13} aria-hidden="true" />
              Clear Real History
            </button>
          )}
        </div>
      </div>

      {/* Explicit Real vs Demo indicator */}
      <div
        className={[
          "mb-6 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs",
          showDemo
            ? "border-caution/40 bg-caution/[0.08] text-caution"
            : "border-signal/25 bg-signal/[0.06] text-ink-dim",
        ].join(" ")}
      >
        <Database size={15} className={showDemo ? "text-caution" : "text-signal-bright"} aria-hidden="true" />
        {showDemo ? (
          <span>
            <strong className="font-semibold text-caution">DEMO SAMPLES:</strong> Static illustrative
            records from <code>mockData.js</code> (the backend does not expose a <code>/history</code> endpoint).
          </span>
        ) : (
          <span>
            <strong className="font-semibold text-ink">REAL SCAN LOG:</strong> Locally recorded results
            from genuine FastAPI analyses run in this browser.
          </span>
        )}
      </div>

      {showDemo && isLoadingDemo && (
        <div className="flex items-center gap-2 text-sm text-ink-dim">
          <Loader2 size={16} className="animate-spin" />
          Loading demo samples...
        </div>
      )}

      {!isLoadingDemo && activeEntries.length === 0 && (
        <EmptyState
          icon={HistoryIcon}
          title={showDemo ? "No demo entries available" : "No real analyses recorded yet"}
          description="Analyze a message or screenshot first and it will appear here automatically."
          action={
            <Button as={Link} to="/analyze" icon={ArrowRight} iconPosition="right">
              Analyze Content
            </Button>
          }
        />
      )}

      {!isLoadingDemo && activeEntries.length > 0 && (
        <HistoryTable
          entries={activeEntries}
          onOpenEntry={!showDemo ? handleOpenEntry : undefined}
        />
      )}
    </div>
  );
}
