import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ShieldAlert,
  ShieldCheck,
  BarChart3,
  ArrowRight,
  Database,
  Eye,
  Trash2,
  Server,
  Clock,
  MessageSquare,
  Image as ImageIcon,
} from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Button from "../components/Button.jsx";
import RiskBadge, { RISK_LEVELS } from "../components/RiskBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import {
  getRealHistory,
  clearRealHistory,
  computeRealDashboardStats,
} from "../utils/historyStore.js";
import { checkBackendHealth, fetchHistory } from "../api/analysisService.js";

const RISK_ORDER = ["low", "medium", "high", "critical"];

function StatCard({ icon: Icon, label, value, subtext, accentClass = "text-signal-bright", badge }) {
  return (
    <div className="glass-card glass-card-hover rounded-2xl border border-line p-5">
      <div className="flex items-start justify-between gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-panel-raised/90 ${accentClass}`}>
          <Icon size={18} aria-hidden="true" />
        </span>
        {badge}
      </div>
      <p className="mt-4 text-xs font-medium uppercase tracking-wider text-ink-faint">{label}</p>
      <p className="mt-1.5 font-display text-3xl font-bold tabular-nums text-ink">{value}</p>
      <p className="mt-1 text-xs text-ink-dim">{subtext}</p>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [realEntries, setRealEntries] = useState(() => getRealHistory());
  const [demoEntries, setDemoEntries] = useState([]);
  const [previewDemo, setPreviewDemo] = useState(false);
  const [health, setHealth] = useState({ checked: false, online: false, model_trained: false });

  useEffect(() => {
    setRealEntries(getRealHistory());
    checkBackendHealth().then((status) => {
      setHealth({ checked: true, ...status });
    });
  }, []);

  useEffect(() => {
    if (!previewDemo || demoEntries.length > 0) return;
    let active = true;
    fetchHistory().then((rows) => {
      if (active) setDemoEntries(rows);
    });
    return () => {
      active = false;
    };
  }, [previewDemo, demoEntries.length]);

  const activeEntries = previewDemo ? demoEntries : realEntries;
  const stats = computeRealDashboardStats(activeEntries);
  const hasRealData = realEntries.length > 0;

  function handleClearReal() {
    clearRealHistory();
    setRealEntries([]);
  }

  function handleOpenEntry(entry) {
    if (entry.result) {
      navigate("/result", { state: { result: entry.result } });
    }
  }

  return (
    <div className="container-page py-12 sm:py-14">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <PageHeader
          eyebrow="Security Operations Overview"
          title="CyberMind AI Dashboard"
          description="Monitor real scan outcomes, risk distribution, and recent analysis activity."
        />

        <div className="mb-10 flex flex-wrap items-center gap-3">
          {/* Live FastAPI health badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/75 px-3.5 py-1.5 text-xs text-ink-dim backdrop-blur-md">
            <Server size={13} className={health.online ? "text-safe" : "text-ink-faint"} aria-hidden="true" />
            {!health.checked ? (
              <span>Checking API...</span>
            ) : health.online ? (
              <span>
                API Online · {health.model_trained ? "ML Model Ready" : "Model Not Trained"}
              </span>
            ) : (
              <span>Backend Offline</span>
            )}
          </div>

          <Button as={Link} to="/analyze" icon={ArrowRight} iconPosition="right" size="md">
            New Analysis
          </Button>
        </div>
      </div>

      {/* Clear Real vs Demo Data Status Banner */}
      <div
        className={[
          "mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs",
          previewDemo
            ? "border-caution/40 bg-caution/[0.08] text-caution"
            : "border-signal/25 bg-signal/[0.06] text-ink-dim",
        ].join(" ")}
      >
        <div className="flex items-center gap-2.5">
          <Database size={15} className={previewDemo ? "text-caution" : "text-signal-bright"} aria-hidden="true" />
          {previewDemo ? (
            <span>
              <strong className="font-semibold text-caution">DEMO DATA PREVIEW:</strong> Showing sample
              illustrative records only — not real user analyses.
            </span>
          ) : (
            <span>
              <strong className="font-semibold text-ink">REAL DATA MODE:</strong>{" "}
              {hasRealData
                ? `Metrics reflect ${realEntries.length} genuine analysis ${realEntries.length === 1 ? "result" : "results"} returned by the CyberMind backend in this browser.`
                : "No real analyses have been run yet. No placeholder statistics are fabricated."}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!previewDemo && hasRealData && (
            <button
              type="button"
              onClick={handleClearReal}
              className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-[11px] font-medium text-ink-dim transition-colors hover:border-alarm/50 hover:text-alarm"
            >
              <Trash2 size={12} aria-hidden="true" />
              Clear Real History
            </button>
          )}
          <button
            type="button"
            onClick={() => setPreviewDemo((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel/80 px-3 py-1 text-[11px] font-medium text-ink transition-colors hover:border-signal-bright/50"
          >
            <Eye size={12} aria-hidden="true" />
            {previewDemo ? "Back to Real Data" : "Preview Demo Data"}
          </button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Activity}
          label="Total Analyses"
          value={stats ? stats.total : "—"}
          subtext={
            stats
              ? previewDemo
                ? "Sample demo records"
                : "Verified backend scans"
              : "Run an analysis to record data"
          }
          accentClass="text-signal-bright"
          badge={
            <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-ink-faint">
              {previewDemo ? "Demo" : "Real"}
            </span>
          }
        />
        <StatCard
          icon={ShieldAlert}
          label="Scam Detections"
          value={stats ? stats.scams : "—"}
          subtext={
            stats
              ? `${stats.suspicious} suspicious flagged`
              : "Awaiting real scan results"
          }
          accentClass="text-alarm"
        />
        <StatCard
          icon={ShieldCheck}
          label="Legitimate Messages"
          value={stats ? stats.legitimate : "—"}
          subtext={
            stats
              ? `${Math.round((stats.legitimate / stats.total) * 100)}% of recorded scans`
              : "Awaiting real scan results"
          }
          accentClass="text-safe"
        />
        <StatCard
          icon={BarChart3}
          label="High / Critical"
          value={stats ? stats.distribution.high + stats.distribution.critical : "—"}
          subtext={
            stats
              ? `${stats.distribution.critical} critical · ${stats.distribution.high} high`
              : "No severity data yet"
          }
          accentClass="text-risk-high"
        />
      </div>

      {/* Risk Distribution + Recent History */}
      {!stats ? (
        <div className="mt-8">
          <EmptyState
            icon={Activity}
            title="No real analysis data recorded yet"
            description="Submit a suspicious message or screenshot to populate your real-time risk distribution and recent history — or toggle 'Preview Demo Data' above to inspect sample layouts."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button as={Link} to="/analyze" icon={ArrowRight} iconPosition="right">
                  Analyze a Message or Screenshot
                </Button>
                <Button variant="ghost" onClick={() => setPreviewDemo(true)}>
                  Preview Demo Data
                </Button>
              </div>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Risk Distribution Card */}
          <div className="glass-card rounded-2xl border border-line p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-ink">
                  Risk Distribution
                </h2>
                <p className="text-xs text-ink-dim">
                  Breakdown across {stats.total} {previewDemo ? "demo" : "recorded"} analyses
                </p>
              </div>
              <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10px] uppercase text-ink-faint">
                {previewDemo ? "Demo" : "Real"}
              </span>
            </div>

            <div className="space-y-4">
              {RISK_ORDER.map((level) => {
                const count = stats.distribution[level] || 0;
                const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                const cfg = RISK_LEVELS[level];

                return (
                  <div key={level}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className={`font-medium ${cfg.text}`}>{cfg.label}</span>
                      <span className="tabular-nums text-ink-dim">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-panel-raised">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: cfg.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Analysis History */}
          <div className="glass-card rounded-2xl border border-line p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-ink">
                  Recent Analysis History
                </h2>
                <p className="text-xs text-ink-dim">
                  Latest {previewDemo ? "demo" : "verified"} scans
                </p>
              </div>
              <Link
                to="/history"
                className="text-xs font-medium text-signal-bright hover:underline"
              >
                View all →
              </Link>
            </div>

            <div className="space-y-2.5">
              {activeEntries.slice(0, 5).map((entry) => {
                const clickable = Boolean(entry.result);
                return (
                  <div
                    key={entry.id}
                    onClick={clickable ? () => handleOpenEntry(entry) : undefined}
                    role={clickable ? "button" : undefined}
                    tabIndex={clickable ? 0 : undefined}
                    onKeyDown={
                      clickable
                        ? (e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleOpenEntry(entry);
                            }
                          }
                        : undefined
                    }
                    className={[
                      "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/80 bg-panel-raised/55 px-4 py-3 transition-colors",
                      clickable && "cursor-pointer hover:border-signal-bright/45 hover:bg-panel-raised",
                    ].join(" ")}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-panel text-signal-bright">
                        {entry.type === "Screenshot" ? (
                          <ImageIcon size={15} aria-hidden="true" />
                        ) : (
                          <MessageSquare size={15} aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {entry.category}
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-ink-faint">
                          <Clock size={11} aria-hidden="true" />
                          <span>{entry.date}</span>
                          <span>·</span>
                          <span>{entry.type}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs tabular-nums text-ink-dim">
                        {entry.risk_score}/100
                      </span>
                      <RiskBadge level={entry.risk_level} size="sm" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
