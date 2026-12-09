import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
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
  PieChart,
} from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Button from "../components/Button.jsx";
import TiltCard3D from "../components/TiltCard3D.jsx";
import RiskBadge, { RISK_LEVELS } from "../components/RiskBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import {
  getRealHistory,
  clearRealHistory,
  computeRealDashboardStats,
} from "../utils/historyStore.js";
import { checkBackendHealth, fetchHistory } from "../api/analysisService.js";

const RISK_ORDER = ["low", "medium", "high", "critical"];

function StatCard({ icon: Icon, label, value, subtext, accentClass = "text-cyanx", badge }) {
  return (
    <TiltCard3D className="p-5" intensity={5}>
      <div className="flex items-start justify-between gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-panel-raised/90 ${accentClass}`}>
          <Icon size={18} aria-hidden="true" />
        </span>
        {badge}
      </div>
      <p className="mt-4 text-xs font-medium uppercase tracking-wider text-ink-faint">{label}</p>
      <p className="mt-1.5 font-display text-3xl font-bold tabular-nums text-ink">{value}</p>
      <p className="mt-1 text-xs text-ink-dim">{subtext}</p>
    </TiltCard3D>
  );
}

function VerdictDonut({ scams, suspicious, legitimate, total }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { key: "scam", label: "Scam", count: scams, color: "#EF4444" },
    { key: "suspicious", label: "Suspicious", count: suspicious, color: "#F97316" },
    { key: "safe", label: "Likely Safe", count: legitimate, color: "#22C55E" },
  ];

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
        <svg width="128" height="128" viewBox="0 0 120 120" className="-rotate-90" aria-label="Verdict breakdown chart">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#162038" strokeWidth="14" />
          {total > 0 &&
            segments.map((seg) => {
              const ratio = seg.count / total;
              const segLen = ratio * circumference;
              const offset = -cumulativeOffset;
              cumulativeOffset += segLen;
              if (seg.count === 0) return null;
              return (
                <circle
                  key={seg.key}
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="14"
                  strokeDasharray={`${segLen} ${circumference}`}
                  strokeDashoffset={offset}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-xl font-bold tabular-nums text-ink">{total}</span>
          <span className="font-mono text-[10px] uppercase text-ink-faint">Scans</span>
        </div>
      </div>

      <div className="w-full space-y-2.5">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
          return (
            <div key={seg.key} className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-ink-dim">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                {seg.label}
              </span>
              <span className="font-mono tabular-nums text-ink">
                {seg.count} <span className="text-ink-faint">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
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
    if (!previewDemo || demoEntries.length > 0) return undefined;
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
          description="Monitor verified scan outcomes, risk distribution, and recent detection activity."
        />

        <div className="mb-10 flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/80 px-3.5 py-1.5 text-xs text-ink-dim backdrop-blur-md">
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

      {/* Real vs Demo Banner */}
      <div
        className={[
          "mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs",
          previewDemo
            ? "border-caution/40 bg-caution/[0.08] text-caution"
            : "border-cyanx/25 bg-cyanx/[0.06] text-ink-dim",
        ].join(" ")}
      >
        <div className="flex items-center gap-2.5">
          <Database size={15} className={previewDemo ? "text-caution" : "text-cyanx"} aria-hidden="true" />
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel/80 px-3 py-1 text-[11px] font-medium text-ink transition-colors hover:border-cyanx/50"
          >
            <Eye size={12} aria-hidden="true" />
            {previewDemo ? "Back to Real Data" : "Preview Demo Data"}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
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
          accentClass="text-cyanx"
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

      {/* Overview Charts + Recent History */}
      {!stats ? (
        <div className="mt-8">
          <EmptyState
            icon={Activity}
            title="No real analysis data recorded yet"
            description="Submit a suspicious message or screenshot to populate your real-time scam detection overview and recent history — or toggle 'Preview Demo Data' above to inspect sample layouts."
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
        <div className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left column: Verdict Donut + Risk Distribution */}
          <div className="flex flex-col gap-6">
            <div className="glass-card rounded-2xl border border-line p-6">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyanx/15 text-cyanx">
                    <PieChart size={16} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-semibold text-ink">
                      Scam Detection Overview
                    </h2>
                    <p className="text-xs text-ink-dim">Verdict distribution</p>
                  </div>
                </div>
                <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10px] uppercase text-ink-faint">
                  {previewDemo ? "Demo" : "Real"}
                </span>
              </div>

              <VerdictDonut
                scams={stats.scams}
                suspicious={stats.suspicious}
                legitimate={stats.legitimate}
                total={stats.total}
              />
            </div>

            <div className="glass-card rounded-2xl border border-line p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-semibold text-ink">
                    Risk Level Distribution
                  </h2>
                  <p className="text-xs text-ink-dim">
                    Breakdown across {stats.total} {previewDemo ? "demo" : "recorded"} analyses
                  </p>
                </div>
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
                        <span className="font-mono tabular-nums text-ink-dim">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-panel-raised">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: cfg.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: Recent Analysis History */}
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
                className="text-xs font-medium text-cyanx hover:underline"
              >
                View all →
              </Link>
            </div>

            <div className="space-y-3">
              {activeEntries.slice(0, 6).map((entry, idx) => {
                const clickable = Boolean(entry.result);
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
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
                      "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/80 bg-panel-raised/60 px-4 py-3 transition-all",
                      clickable && "cursor-pointer hover:border-cyanx/45 hover:bg-panel-raised",
                    ].join(" ")}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-panel text-cyanx">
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
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
