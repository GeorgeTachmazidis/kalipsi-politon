import { TRAD, FRAG, getTarget, isComplete } from "@/lib/salesConfig";

const STORAGE_KEY = "kalipsi_bimonthly_snapshots_v1";
const LIVE_COMMENT_KEY = "kalipsi_live_bimonthly_comment_v1";

const GREEK_MONTH_NAMES = [
  "Ιανουάριος",
  "Φεβρουάριος",
  "Μάρτιος",
  "Απρίλιος",
  "Μάιος",
  "Ιούνιος",
  "Ιούλιος",
  "Αύγουστος",
  "Σεπτέμβριος",
  "Οκτώβριος",
  "Νοέμβριος",
  "Δεκέμβριος",
];

const TRAD_SET = new Set(TRAD.map(Number));
const FRAG_SET = new Set(FRAG.map(Number));

export function getBimonthlyPeriod(date = new Date()) {
  const year = date.getFullYear();
  const monthIndex = date.getMonth();
  const pairStartIndex = Math.floor(monthIndex / 2) * 2;
  const m1 = String(pairStartIndex + 1).padStart(2, "0");
  const m2 = String(pairStartIndex + 2).padStart(2, "0");

  return {
    id: `${year}-${m1}_${m2}`,
    label: `${GREEK_MONTH_NAMES[pairStartIndex]} – ${GREEK_MONTH_NAMES[pairStartIndex + 1]} ${year}`,
    year,
  };
}

export function calcCoveragePct(visits, target) {
  const v = Number(visits) || 0;
  const t = Number(target) || 0;
  if (t <= 0) return v > 0 ? 100 : 0;
  return Number(((v / t) * 100).toFixed(1));
}

export function getSellerCategory(id) {
  const numId = Number(id);
  if (TRAD_SET.has(numId) || numId < 200) return "traditional";
  if (FRAG_SET.has(numId)) return "fragmented";
  return "fragmented";
}

export function buildSellersSummaryFromHome({ data = {}, sellers = {} }) {
  const ids = Object.keys(sellers)
    .map(Number)
    .filter((n) => !Number.isNaN(n))
    .sort((a, b) => a - b);

  return ids.map((id) => {
    const visits = Number(data[id] ?? 0) || 0;
    const counties = Array.isArray(sellers[id]) ? sellers[id] : [];
    const target = Number(getTarget(id)) || 0;
    const completed = Boolean(isComplete(id, visits));
    const category = getSellerCategory(id);
    const isTraditional = category === "traditional";

    const traditional = isTraditional
      ? { visits, target, coveragePct: calcCoveragePct(visits, target) }
      : { visits: 0, target: 0, coveragePct: 0 };

    const fragmented = !isTraditional
      ? { visits, target, coveragePct: calcCoveragePct(visits, target) }
      : { visits: 0, target: 0, coveragePct: 0 };

    return {
      id: String(id),
      sellerId: id,
      name: `Κωδικός ${id}`,
      category,
      categoryLabel: isTraditional ? "Traditional" : "Fragmented",
      counties,
      completed,
      isZero: visits === 0,
      traditional,
      fragmented,
      total: {
        visits,
        target,
        coveragePct: calcCoveragePct(visits, target),
      },
    };
  });
}

function summarizeCategoryRows(rows) {
  const visits = rows.reduce((s, r) => s + (r.total?.visits || 0), 0);
  const target = rows.reduce((s, r) => s + (r.total?.target || 0), 0);
  const completedCount = rows.filter((r) => r.completed).length;
  const zeroCount = rows.filter((r) => r.isZero).length;

  return {
    visits,
    target,
    coveragePct: calcCoveragePct(visits, target),
    sellersCount: rows.length,
    completedCount,
    completedPct: calcCoveragePct(completedCount, rows.length),
    zeroCount,
  };
}

export function createBimonthlySnapshot({
  data = {},
  sellers = {},
  comment = "",
  source = "manual",
  periodDate = new Date(),
}) {
  const period = getBimonthlyPeriod(periodDate);
  const sellerRows = buildSellersSummaryFromHome({ data, sellers });

  const fragRows = sellerRows.filter((r) => r.category === "fragmented");
  const tradRows = sellerRows.filter((r) => r.category === "traditional");

  const fragmentedSummary = summarizeCategoryRows(fragRows);
  const traditionalSummary = summarizeCategoryRows(tradRows);
  const overallSummary = summarizeCategoryRows(sellerRows);

  return {
    id: `${period.id}__${Date.now()}`,
    periodId: period.id,
    periodLabel: period.label,
    savedAt: new Date().toISOString(),
    source,
    comment,
    totals: {
      fragmented: fragmentedSummary,
      traditional: traditionalSummary,
      overall: overallSummary,
      sellersCount: overallSummary.sellersCount,
      completedCount: overallSummary.completedCount,
      zeroSellersCount: overallSummary.zeroCount,
    },
    sellers: sellerRows,
  };
}

export function compareWithPreviousSnapshot(currentSnap, prevSnap) {
  if (!currentSnap || !prevSnap) return null;

  const visitsDiff =
    (currentSnap.totals?.overall?.visits || 0) -
    (prevSnap.totals?.overall?.visits || 0);

  const coverageDiff = Number(
    (
      (currentSnap.totals?.overall?.coveragePct || 0) -
      (prevSnap.totals?.overall?.coveragePct || 0)
    ).toFixed(1)
  );

  const prevMap = new Map(
    (prevSnap.sellers || []).map((s) => [String(s.id), s])
  );

  const perSellerDiff = {};
  (currentSnap.sellers || []).forEach((s) => {
    const prevS = prevMap.get(String(s.id));
    const prevVisits = prevS ? prevS.total?.visits || 0 : 0;
    perSellerDiff[String(s.id)] = {
      visitsDiff: (s.total?.visits || 0) - prevVisits,
      prevVisits,
    };
  });

  return {
    prevLabel: prevSnap.periodLabel,
    visitsDiff,
    coverageDiff,
    perSellerDiff,
  };
}

export function loadLiveBimonthlyComment() {
  try {
    return localStorage.getItem(LIVE_COMMENT_KEY) || "";
  } catch {
    return "";
  }
}

export function saveLiveBimonthlyComment(comment = "") {
  try {
    const clean = String(comment ?? "");
    if (clean.trim()) {
      localStorage.setItem(LIVE_COMMENT_KEY, clean);
      return clean;
    }
    localStorage.removeItem(LIVE_COMMENT_KEY);
    return "";
  } catch {
    return "";
  }
}

export function loadBimonthlySnapshots() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSnapshots(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}
export function saveBimonthlySnapshot(params = {}) {
  const effectiveComment =
    typeof params.comment === "string"
      ? params.comment
      : loadLiveBimonthlyComment();

  const snap = createBimonthlySnapshot({
    ...params,
    comment: effectiveComment,
  });

  const current = loadBimonthlySnapshots();
  const withoutSamePeriod = current.filter(
    (item) => item.periodId !== snap.periodId
  );
  const updated = [snap, ...withoutSamePeriod];
  persistSnapshots(updated);

  if (params.source === "reset") {
    saveLiveBimonthlyComment("");
  }

  return { snapshot: snap, snapshots: updated };
}

export function updateSnapshotComment(snapshotId, comment) {
  const current = loadBimonthlySnapshots();
  const updated = current.map((item) =>
    item.id === snapshotId ? { ...item, comment } : item
  );
  persistSnapshots(updated);
  return updated;
}

export function deleteBimonthlySnapshot(snapshotId) {
  const current = loadBimonthlySnapshots();
  const updated = current.filter((item) => item.id !== snapshotId);
  persistSnapshots(updated);
  return updated;
}

function escapeCsvCell(val) {
  return `"${String(val ?? "").replace(/"/g, '""')}"`;
}

export function exportSnapshotsToExcelCsv(periods = []) {
  const lines = [];
  lines.push(
    [
      "Περίοδος",
      "Ημερομηνία Καταγραφής",
      "Τύπος",
      "Κωδικός Πωλητή",
      "Κατηγορία",
      "Νομοί",
      "Επισκέψεις",
      "Στόχος",
      "Κάλυψη %",
      "Κατάσταση",
      "Σχόλια Διμήνου",
    ]
      .map(escapeCsvCell)
      .join(";")
  );

  periods.forEach((p) => {
    const dateStr = p.savedAt
      ? new Date(p.savedAt).toLocaleString("el-GR")
      : "Τρέχον";
    const typeStr = p.isLive
      ? "Τρέχον"
      : p.source === "reset"
      ? "Reset"
      : "Snapshot";

    (p.sellers || []).forEach((s) => {
      const statusStr = s.isZero
        ? "Μηδενικός"
        : s.completed
        ? "Ολοκληρώθηκε"
        : "Σε εξέλιξη";

      lines.push(
        [
          p.periodLabel,
          dateStr,
          typeStr,
          s.sellerId ?? s.id,
          s.categoryLabel || s.category,
          (s.counties || []).join(", "),
          s.total?.visits ?? 0,
          s.total?.target ?? 0,
          `${s.total?.coveragePct ?? 0}%`,
          statusStr,
          p.comment || "",
        ]
          .map(escapeCsvCell)
          .join(";")
      );
    });
  });

  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kalipsi-statistika-excel-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
