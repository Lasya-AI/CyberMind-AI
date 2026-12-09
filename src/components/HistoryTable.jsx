import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, ArrowUpDown, ExternalLink } from "lucide-react";
import RiskBadge from "./RiskBadge.jsx";
import EmptyState from "./EmptyState.jsx";

const RISK_FILTERS = [
  { id: "all", label: "All" },
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
  { id: "critical", label: "Critical" },
];

export default function HistoryTable({ entries, onOpenEntry }) {
  const [query, setQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [sortDesc, setSortDesc] = useState(true);

  const filtered = useMemo(() => {
    let rows = entries;

    if (riskFilter !== "all") {
      rows = rows.filter((row) => row.risk_level === riskFilter);
    }

    if (query.trim()) {
      const lower = query.toLowerCase();
      rows = rows.filter(
        (row) =>
          row.category.toLowerCase().includes(lower) ||
          row.type.toLowerCase().includes(lower)
      );
    }

    rows = [...rows].sort((a, b) =>
      sortDesc ? b.risk_score - a.risk_score : a.risk_score - b.risk_score
    );

    return rows;
  }, [entries, query, riskFilter, sortDesc]);

  return (
    <div>
      {/* Controls */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by category or type..."
            className="w-full rounded-xl border border-line bg-panel/80 py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint focus:border-cyanx outline-none transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {RISK_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setRiskFilter(filter.id)}
              className={[
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                riskFilter === filter.id
                  ? "border-cyanx/50 bg-cyanx/15 text-white"
                  : "border-line bg-panel/50 text-ink-dim hover:text-ink",
              ].join(" ")}
            >
              {filter.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSortDesc((prev) => !prev)}
            className="flex items-center gap-1.5 rounded-full border border-line bg-panel/50 px-3 py-1.5 text-xs font-medium text-ink-dim hover:text-ink transition-colors"
          >
            <ArrowUpDown size={12} />
            Risk {sortDesc ? "high → low" : "low → high"}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No analyses match your filters"
          description="Try a different search term or clear the risk filter."
        />
      ) : (
        <>
          {/* Table on larger screens */}
          <div className="glass-card hidden overflow-hidden rounded-2xl border border-line sm:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-hull/80 text-xs uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3.5 font-medium">Date</th>
                  <th className="px-5 py-3.5 font-medium">Type</th>
                  <th className="px-5 py-3.5 font-medium">Category</th>
                  <th className="px-5 py-3.5 font-medium">Source</th>
                  <th className="px-5 py-3.5 font-medium">Risk</th>
                  <th className="px-5 py-3.5 font-medium">Level</th>
                  {onOpenEntry && <th className="px-5 py-3.5 font-medium text-right">Action</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} className="border-b border-line/60 last:border-0 hover:bg-white/[0.025] transition-colors">
                    <td className="px-5 py-3.5 text-ink-dim">{row.date}</td>
                    <td className="px-5 py-3.5 text-ink-dim">{row.type}</td>
                    <td className="px-5 py-3.5 font-medium text-ink">{row.category}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={[
                          "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase",
                          row._source === "backend"
                            ? "border-safe/35 bg-safe/10 text-safe"
                            : "border-caution/35 bg-caution/10 text-caution",
                        ].join(" ")}
                      >
                        {row._source === "backend" ? "Real" : "Demo"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-ink">{row.risk_score}/100</td>
                    <td className="px-5 py-3.5">
                      <RiskBadge level={row.risk_level} size="sm" />
                    </td>
                    {onOpenEntry && (
                      <td className="px-5 py-3.5 text-right">
                        {row.result ? (
                          <button
                            type="button"
                            onClick={() => onOpenEntry(row)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-cyanx hover:underline"
                          >
                            Inspect
                            <ExternalLink size={12} aria-hidden="true" />
                          </button>
                        ) : (
                          <span className="text-xs text-ink-faint">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards on mobile */}
          <div className="flex flex-col gap-3 sm:hidden">
            {filtered.map((row, idx) => (
              <motion.div
                key={row.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                onClick={row.result && onOpenEntry ? () => onOpenEntry(row) : undefined}
                className="glass-card rounded-xl border border-line p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-ink text-sm">{row.category}</p>
                  <RiskBadge level={row.risk_level} size="sm" />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-ink-faint">
                  <span>{row.date} · {row.type} · {row._source === "backend" ? "Real" : "Demo"}</span>
                  <span className="font-mono tabular-nums text-ink-dim">{row.risk_score}/100</span>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
