import React, { useMemo, useState, useEffect } from "react";
import {
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  BookmarkPlus,
  Trash2,
  X,
  AlertTriangle,
  BarChart3,
  MessageSquare,
  TrendingUp,
  Check,
  Eraser,
} from "lucide-react";
import {
  createBimonthlySnapshot,
  compareWithPreviousSnapshot,
  exportSnapshotsToExcelCsv,
} from "@/bimonthlyStatsStorage";

export default function BimonthlyStatsModal({
  isOpen,
  onClose,
  data = {},
  sellers = {},
  snapshots = [],
  liveComment = "",
  onSaveLiveComment,
  onSaveManualSnapshot,
  onUpdateComment,
  onDeleteSnapshot,
}) {
  const [openId, setOpenId] = useState("LIVE_CURRENT");
  const [onlyZero, setOnlyZero] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState({});

  useEffect(() => {
    const map = { LIVE_CURRENT: liveComment || "" };
    snapshots.forEach((s) => {
      map[s.id] = s.comment || "";
    });
    setCommentDrafts(map);
  }, [snapshots, liveComment]);

  const liveSnapshot = useMemo(() => {
    const snap = createBimonthlySnapshot({
      data,
      sellers,
      comment: liveComment || "",
      source: "live",
    });
    return {
      ...snap,
      id: "LIVE_CURRENT",
      periodLabel: `Τρέχον (${snap.periodLabel})`,
      isLive: true,
    };
  }, [data, sellers, liveComment]);

  const allPeriods = useMemo(
    () => [liveSnapshot, ...snapshots],
    [liveSnapshot, snapshots]
  );

  if (!isOpen) return null;

  const toggleAccordion = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const handleSaveCommentForPeriod = (period) => {
    const text = commentDrafts[period.id] ?? "";
    if (period.isLive) {
      onSaveLiveComment?.(text);
    } else {
      onUpdateComment?.(period.id, text);
    }
  };

  const handleDeleteCommentForPeriod = (period) => {
    setCommentDrafts((prev) => ({ ...prev, [period.id]: "" }));
    if (period.isLive) {
      onSaveLiveComment?.("");
    } else {
      onUpdateComment?.(period.id, "");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Στατιστικά Διμήνου"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border text-white shadow-2xl"
        style={{
          backgroundColor: "hsl(var(--sales-surface))",
          borderColor: "hsl(var(--sales-border))",
        }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-3 sm:px-5"
          style={{
            backgroundColor: "hsl(var(--sales-panel))",
            borderColor: "hsl(var(--sales-border))",
          }}
        >
          <div className="flex items-center gap-2">
            <BarChart3
              className="h-5 w-5 shrink-0"
              style={{ color: "hsl(var(--sales-accent))" }}
            />
            <div>
              <h2 className="text-sm font-semibold sm:text-base">
                Στατιστικά & Καλύψεις Διμήνου
              </h2>
              <p className="text-[11px]" style={{ color: "hsl(var(--sales-muted))" }}>
                Επισκέψεις / στόχος • Traditional & Fragmented • Σύγκριση διμήνων
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {typeof onSaveManualSnapshot === "function" && (
              <button
                type="button"
                onClick={onSaveManualSnapshot}
                className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: "hsl(var(--sales-selected))",
                  borderColor: "hsl(var(--sales-accent))",
                  color: "hsl(var(--sales-accent))",
                }}
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                Αποθήκευση Snapshot
              </button>
            )}

            <button
              type="button"
              onClick={() => setOnlyZero((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: onlyZero
                  ? "hsl(var(--sales-selected))"
                  : "transparent",
                borderColor: onlyZero
                  ? "hsl(var(--sales-accent))"
                  : "hsl(var(--sales-border))",
                color: onlyZero
                  ? "hsl(var(--sales-accent))"
                  : "hsl(var(--sales-detail))",
              }}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Μηδενικοί ({liveSnapshot.totals.zeroSellersCount})
            </button>

            <button
              type="button"
              onClick={() => exportSnapshotsToExcelCsv(allPeriods)}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
              style={{
                borderColor: "hsl(var(--sales-border))",
                color: "hsl(var(--sales-success))",
              }}
              title="Εξαγωγή σε αρχείο CSV για Excel"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Excel (CSV)
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border p-1.5 hover:opacity-80"
              style={{ borderColor: "hsl(var(--sales-border))" }}
              aria-label="Κλείσιμο"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-3 sm:p-4">
          {allPeriods.map((period, idx) => {
            const isOpenItem = openId === period.id;
            const prevPeriod = allPeriods[idx + 1] || null;
            const comparison = compareWithPreviousSnapshot(period, prevPeriod);
            const visibleSellers = onlyZero
              ? (period.sellers || []).filter((s) => s.isZero)
              : period.sellers || [];
            const draftValue = commentDrafts[period.id] ?? "";
            const savedValue = period.comment || "";
            const hasSavedComment = Boolean(savedValue.trim());

            let prevCategory = null;

            return (
              <div
                key={period.id}
                className="overflow-hidden rounded-lg border"
                style={{
                  backgroundColor: "hsl(var(--sales-panel))",
                  borderColor: isOpenItem
                    ? "hsl(var(--sales-accent))"
                    : "hsl(var(--sales-border))",
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(period.id)}
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {isOpenItem ? (
                      <ChevronDown className="h-4 w-4 shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    )}
                    <span className="truncate text-xs font-semibold sm:text-sm">
                      {period.periodLabel}
                    </span>
                    {period.isLive && (
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: "hsl(var(--sales-selected))",
                          color: "hsl(var(--sales-accent))",
                        }}
                      >
                        Τρέχον
                      </span>
                    )}
                    {!period.isLive && period.savedAt && (
                      <span
                        className="hidden text-[11px] sm:inline"
                        style={{ color: "hsl(var(--sales-muted))" }}
                      >
                        ({new Date(period.savedAt).toLocaleDateString("el-GR")})
                      </span>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs">
                    <span style={{ color: "hsl(var(--sales-detail))" }}>
                      <strong>
                        {period.totals.overall.visits}/{period.totals.overall.target}
                      </strong>
                    </span>
                    <span
                      className="rounded px-2 py-0.5 font-semibold"
                      style={{
                        backgroundColor: "hsl(var(--sales-surface))",
                        color:
                          period.totals.overall.coveragePct >= 80
                            ? "hsl(var(--sales-success))"
                            : "hsl(var(--sales-accent))",
                      }}
                    >
                      {period.totals.overall.coveragePct}%
                    </span>
                    {period.totals.zeroSellersCount > 0 && (
                      <span
                        className="rounded px-2 py-0.5 font-medium"
                        style={{
                          backgroundColor: "hsl(var(--sales-surface))",
                          color: "hsl(var(--sales-danger))",
                        }}
                      >
                        0 επισκ.: {period.totals.zeroSellersCount}
                      </span>
                    )}
                  </div>
                </button>

                {isOpenItem && (
                  <div
                    className="space-y-3 border-t p-3 sm:p-4"
                    style={{
                      backgroundColor: "hsl(var(--sales-surface))",
                      borderColor: "hsl(var(--sales-border))",
                    }}
                  >
                    {comparison && (
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                        style={{
                          backgroundColor: "hsl(var(--sales-panel))",
                          borderColor: "hsl(var(--sales-border))",
                        }}
                      >
                        <div className="flex items-center gap-1.5">
                          <TrendingUp
                            className="h-4 w-4 shrink-0"
                            style={{ color: "hsl(var(--sales-accent))" }}
                          />
                          <span>
                            Σύγκριση με <strong>{comparison.prevLabel}</strong>:
                          </span>
                        </div>
                        <div className="flex items-center gap-3 font-semibold">
                          <span>
                            Επισκέψεις:{" "}
                            <span
                              style={{
                                color:
                                  comparison.visitsDiff >= 0
                                    ? "hsl(var(--sales-success))"
                                    : "hsl(var(--sales-danger))",
                              }}
                            >
                              {comparison.visitsDiff >= 0
                                ? `+${comparison.visitsDiff}`
                                : comparison.visitsDiff}
                            </span>
                          </span>
                          <span>
                            Κάλυψη:{" "}
                            <span
                              style={{
                                color:
                                  comparison.coverageDiff >= 0
                                    ? "hsl(var(--sales-success))"
                                    : "hsl(var(--sales-danger))",
                              }}
                            >
                              {comparison.coverageDiff >= 0
                                ? `+${comparison.coverageDiff}%`
                                : `${comparison.coverageDiff}%`}
                            </span>
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <div
                        className="rounded-lg border p-2.5"
                        style={{
                          backgroundColor: "hsl(var(--sales-panel))",
                          borderColor: "hsl(var(--sales-border))",
                        }}
                      >
                        <div className="text-xs" style={{ color: "hsl(var(--sales-muted))" }}>
                          Traditional
                        </div>
                        <div className="mt-1 flex items-baseline justify-between">
                          <span className="text-sm font-bold">
                            {period.totals.traditional.visits} /{" "}
                            {period.totals.traditional.target}
                          </span>
                          <span
                            className="text-xs font-semibold"
                            style={{ color: "hsl(var(--sales-accent))" }}
                          >
                            {period.totals.traditional.coveragePct}%
                          </span>
                        </div>
                      </div>

                      <div
                        className="rounded-lg border p-2.5"
                        style={{
                          backgroundColor: "hsl(var(--sales-panel))",
                          borderColor: "hsl(var(--sales-border))",
                        }}
                      >
                        <div className="text-xs" style={{ color: "hsl(var(--sales-muted))" }}>
                          Fragmented
                        </div>
                        <div className="mt-1 flex items-baseline justify-between">
                          <span className="text-sm font-bold">
                            {period.totals.fragmented.visits} /{" "}
                            {period.totals.fragmented.target}
                          </span>
                          <span
                            className="text-xs font-semibold"
                            style={{ color: "hsl(var(--sales-accent))" }}
                          >
                            {period.totals.fragmented.coveragePct}%
                          </span>
                        </div>
                      </div>

                      <div
                        className="rounded-lg border p-2.5"
                        style={{
                          backgroundColor: "hsl(var(--sales-panel))",
                          borderColor: "hsl(var(--sales-border))",
                        }}
                      >
                        <div className="text-xs" style={{ color: "hsl(var(--sales-muted))" }}>
                          Σύνολο Διμήνου
                        </div>
                        <div className="mt-1 flex items-baseline justify-between">
                          <span className="text-sm font-bold">
                            {period.totals.overall.visits} /{" "}
                            {period.totals.overall.target}
                          </span>
                          <span
                            className="text-xs font-semibold"
                            style={{ color: "hsl(var(--sales-success))" }}
                          >
                            {period.totals.overall.coveragePct}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr
                            className="border-b"
                            style={{
                              borderColor: "hsl(var(--sales-border))",
                              color: "hsl(var(--sales-muted))",
                            }}
                          >
                            <th className="py-2 pr-2">Πωλητής</th>
                            <th className="px-2 py-2">Επισκέψεις / Στόχος</th>
                            {comparison && <th className="px-2 py-2">vs Προηγ.</th>}
                            <th className="py-2 pl-2 text-right">Κάλυψη</th>
                          </tr>
                        </thead>
                        <tbody>
                          {visibleSellers.length === 0 ? (
                            <tr>
                              <td
                                colSpan={comparison ? 4 : 3}
                                className="py-4 text-center"
                                style={{ color: "hsl(var(--sales-muted))" }}
                              >
                                Δεν υπάρχουν εγγραφές.
                              </td>
                            </tr>
                          ) : (
                            visibleSellers.map((seller) => {
                              const diffInfo =
                                comparison?.perSellerDiff?.[String(seller.id)];
                              const isTrad = seller.category === "traditional";
                              const showCategoryDivider = seller.category !== prevCategory;
                              prevCategory = seller.category;

                              return (
                                <React.Fragment key={seller.id}>
                                  {showCategoryDivider && (
                                    <tr
                                      style={{
                                        backgroundColor: "hsl(var(--sales-panel))",
                                      }}
                                    >
                                      <td
                                        colSpan={comparison ? 4 : 3}
                                        className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider"
                                        style={{
                                          color: isTrad
                                            ? "hsl(var(--sales-accent))"
                                            : "hsl(var(--sales-detail))",
                                        }}
                                      >
                                        {isTrad
                                          ? "Traditional (Κωδικοί < 200)"
                                          : "Fragmented (Κωδικοί ≥ 200)"}
                                      </td>
                                    </tr>
                                  )}
                                  <tr
                                    className="border-b last:border-b-0"
                                    style={{
                                      borderColor: "hsl(var(--sales-border))",
                                      backgroundColor: seller.isZero
                                        ? "hsl(var(--sales-selected))"
                                        : isTrad
                                        ? "rgba(56, 189, 248, 0.04)"
                                        : "transparent",
                                    }}
                                  >
                                    <td className="py-2 pr-2 font-medium">
                                      <div className="flex items-center gap-2">
                                        <span>{seller.name}</span>
                                        <span
                                          className="rounded px-1.5 py-0.2 text-[10px] font-semibold"
                                          style={{
                                            backgroundColor: "hsl(var(--sales-panel))",
                                            color: isTrad
                                              ? "hsl(var(--sales-accent))"
                                              : "hsl(var(--sales-muted))",
                                          }}
                                        >
                                          {isTrad ? "TRAD" : "FRAG"}
                                        </span>
                                      </div>
                                      {seller.isZero && (
                                        <span
                                          className="text-[11px] font-semibold"
                                          style={{ color: "hsl(var(--sales-danger))" }}
                                        >
                                          Μηδενικός (0)
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-2 py-2 font-semibold">
                                      {seller.total.visits} / {seller.total.target}
                                    </td>
                                    {comparison && (
                                      <td className="px-2 py-2 font-semibold">
                                        {diffInfo ? (
                                          <span
                                            style={{
                                              color:
                                                diffInfo.visitsDiff >= 0
                                                  ? "hsl(var(--sales-success))"
                                                  : "hsl(var(--sales-danger))",
                                            }}
                                          >
                                            {diffInfo.visitsDiff >= 0
                                              ? `+${diffInfo.visitsDiff}`
                                              : diffInfo.visitsDiff}
                                          </span>
                                        ) : (
                                          "—"
                                        )}
                                      </td>
                                    )}
                                    <td className="py-2 pl-2 text-right font-bold">
                                      <span
                                        style={{
                                          color: seller.isZero
                                            ? "hsl(var(--sales-danger))"
                                            : seller.total.coveragePct >= 80
                                            ? "hsl(var(--sales-success))"
                                            : "hsl(var(--sales-accent))",
                                        }}
                                      >
                                        {seller.total.coveragePct}%
                                      </span>
                                    </td>
                                  </tr>
                                </React.Fragment>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div
                      className="rounded-lg border p-2.5"
                      style={{
                        backgroundColor: "hsl(var(--sales-panel))",
                        borderColor: "hsl(var(--sales-border))",
                      }}
                    >
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium">
                        <MessageSquare className="h-3.5 w-3.5" />
                        Γενικά σχόλια διμήνου
                      </label>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                        <textarea
                          rows={2}
                          value={draftValue}
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({
                              ...prev,
                              [period.id]: e.target.value,
                            }))
                          }
                          placeholder="π.χ. Πήγε λίγο πίσω λόγω άλλου project / άδεια κωδικού..."
                          className="w-full rounded border bg-slate-900/70 p-2 text-xs text-white focus:outline-none"
                          style={{ borderColor: "hsl(var(--sales-border))" }}
                        />
                        <div className="flex shrink-0 gap-1.5 sm:flex-col">
                          <button
                            type="button"
                            onClick={() => handleSaveCommentForPeriod(period)}
                            className="inline-flex items-center justify-center gap-1 rounded border px-3 py-1.5 text-xs font-semibold"
                            style={{
                              borderColor: "hsl(var(--sales-accent))",
                              color: "hsl(var(--sales-accent))",
                            }}
                          >
                            <Check className="h-3.5 w-3.5" />
                            {hasSavedComment ? "Ενημέρωση" : "Αποθήκευση"}
                          </button>

                          {(hasSavedComment || draftValue.trim().length > 0) && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCommentForPeriod(period)}
                              className="inline-flex items-center justify-center gap-1 rounded border px-3 py-1.5 text-xs font-semibold"
                              style={{
                                borderColor: "hsl(var(--sales-border))",
                                color: "hsl(var(--sales-danger))",
                              }}
                            >
                              <Eraser className="h-3.5 w-3.5" />
                              Διαγραφή σχολίου
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {!period.isLive && typeof onDeleteSnapshot === "function" && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => onDeleteSnapshot(period.id)}
                          className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs"
                          style={{
                            borderColor: "hsl(var(--sales-border))",
                            color: "hsl(var(--sales-danger))",
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Διαγραφή snapshot
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
