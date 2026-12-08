// Local persistence for real analyses returned by the FastAPI backend.
// Only genuine backend results (_source === "backend") are saved here so
// dashboard metrics and real history stay strictly separated from demo data.

const STORAGE_KEY = "cybermind_real_history_v1";
const MAX_ENTRIES = 50;

export function getRealHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRealAnalysis(result, type = "Message") {
  if (!result || result._source !== "backend") return null;

  const entry = {
    id: `real-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    date: formatEntryDate(new Date()),
    type,
    category: result.category_label || result.category || "Analysis",
    verdict: result.verdict,
    risk_score: Number(result.risk_score ?? 0),
    risk_level: result.risk_level || "low",
    confidence: Number(result.confidence ?? 0),
    indicators_count: Array.isArray(result.indicators) ? result.indicators.length : 0,
    model_version: result.model_version || "unknown",
    _source: "backend",
    // Keep full payload so user can re-open a past result from History/Dashboard
    result,
  };

  try {
    const existing = getRealHistory();
    const updated = [entry, ...existing].slice(0, MAX_ENTRIES);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }

  return entry;
}

export function clearRealHistory() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function computeRealDashboardStats(entries) {
  if (!entries || entries.length === 0) {
    return null;
  }

  const total = entries.length;
  let scams = 0;
  let suspicious = 0;
  let legitimate = 0;

  const distribution = {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  };

  for (const item of entries) {
    if (item.verdict === "scam") {
      scams += 1;
    } else if (item.verdict === "suspicious") {
      suspicious += 1;
    } else {
      legitimate += 1;
    }

    const lvl = item.risk_level in distribution ? item.risk_level : "low";
    distribution[lvl] += 1;
  }

  return {
    total,
    scams,
    suspicious,
    legitimate,
    distribution,
  };
}

function formatEntryDate(date) {
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
