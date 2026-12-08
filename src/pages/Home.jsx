import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { isComplete, DEFAULT_SELLERS, invertSellers } from "@/lib/salesConfig";
import HexMap from "@/components/sales/HexMap";
import StatsPanel from "@/components/sales/StatsPanel";
import CountyModal from "@/components/sales/CountyModal";
import NotesModal from "@/components/sales/NotesModal";
import CountyFilter from "@/components/sales/CountyFilter";
import SellerManageModal from "@/components/sales/SellerManageModal";
import CollapsibleSection from "@/components/sales/CollapsibleSection";
import SellerCard from "@/components/sales/SellerCard";
import BimonthlyStatsModal from "@/components/BimonthlyStatsModal";
import {
  loadBimonthlySnapshots,
  saveBimonthlySnapshot,
  updateSnapshotComment,
  deleteBimonthlySnapshot,
  loadLiveBimonthlyComment,
  saveLiveBimonthlyComment,
} from "@/bimonthlyStatsStorage";
import {
  Upload,
  Save,
  Download,
  Trash2,
  StickyNote,
  Settings,
  BarChart3,
} from "lucide-react";

const LS_KEY = "sales_v3.9";

function loadLocal() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || {};
  } catch {
    return {};
  }
}

function loadLocalNotes() {
  try {
    return JSON.parse(localStorage.getItem("sales_notes")) || {};
  } catch {
    return {};
  }
}

function loadSellers() {
  try {
    const raw = JSON.parse(localStorage.getItem("sales_sellers"));
    if (raw && typeof raw === "object" && Object.keys(raw).length) return raw;
  } catch {
    // ignore
  }
  return DEFAULT_SELLERS;
}

export default function Home() {
  const [data, setData] = useState(loadLocal);
  const [notes, setNotes] = useState(loadLocalNotes);
  const [activeCounty, setActiveCounty] = useState(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [sellers, setSellers] = useState(loadSellers);
  const [bimonthlySnapshots, setBimonthlySnapshots] = useState(() =>
    loadBimonthlySnapshots()
  );
  const [liveComment, setLiveComment] = useState(() => loadLiveBimonthlyComment());
  const [selectedCounties, setSelectedCounties] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");
  const fileRef = useRef(null);

  const isMobile = useRef(typeof window !== "undefined" && window.innerWidth < 768).current;

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem("sales_notes", JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem("sales_sellers", JSON.stringify(sellers));
    } catch {
      // ignore
    }
  }, [sellers]);

  useEffect(() => {
    if (!statusMsg) return;
    const t = setTimeout(() => setStatusMsg(""), 3000);
    return () => clearTimeout(t);
  }, [statusMsg]);

  const handleSaveLiveComment = useCallback((text) => {
    const saved = saveLiveBimonthlyComment(text);
    setLiveComment(saved);
    setStatusMsg(saved ? "💬 Αποθηκεύτηκε το σχόλιο διμήνου" : "🧹 Διαγράφηκε το σχόλιο διμήνου");
  }, []);

  const updateVisit = useCallback((id, delta) => {
    setData((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  }, []);

  const handleSave = useCallback(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(data));
      localStorage.setItem("sales_notes", JSON.stringify(notes));
      localStorage.setItem("sales_sellers", JSON.stringify(sellers));
      setStatusMsg("✅ Αποθηκεύτηκε τοπικά");
    } catch (e) {
      setStatusMsg(`⚠️ Σφάλμα αποθήκευσης: ${String(e?.message || e)}`);
    }
  }, [data, notes, sellers]);

  const handleBackup = useCallback(() => {
    let txt = "# Backup ΚΑΛΥΨΗ ΠΩΛΗΤΩΝ - " + new Date().toLocaleDateString("el-GR") + "\n";
    txt += "# VISITS\n";
    for (let id in data) txt += id + "," + data[id] + "\n";
    txt += "# NOTES\n";
    for (let id in notes) {
      if (notes[id] && notes[id].trim()) {
        txt += id + "||" + notes[id].replace(/\n/g, "\\n") + "\n";
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
    a.download = "backup_v3.9_" + new Date().toISOString().slice(0, 10) + ".txt";
    a.click();
  }, [data, notes]);

  const handleUpload = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const newData = { ...data };
        const newNotes = { ...notes };
        let section = "visits";

        ev.target.result.split("\n").forEach((l) => {
          if (l.startsWith("# NOTES")) {
            section = "notes";
            return;
          }
          if (l.startsWith("#")) return;

          if (section === "notes") {
            const sep = l.indexOf("||");
            if (sep > 0) {
              const id = parseInt(l.slice(0, sep));
              const text = l.slice(sep + 2).replace(/\\n/g, "\n");
              if (!isNaN(id)) newNotes[id] = text;
            }
          } else {
            const p = l.split(/[,;]/);
            if (p.length === 2) {
              const id = parseInt(p[0]);
              const v = parseInt(p[1]);
              if (!isNaN(id) && !isNaN(v)) newData[id] = v;
            }
          }
        });

        setData(newData);
        setNotes(newNotes);
        setStatusMsg("📂 Αρχείο φορτώθηκε");
      };
      reader.readAsText(file);
      e.target.value = "";
    },
    [data, notes]
  );

  const handleSaveManualSnapshot = useCallback(() => {
    const { snapshots: updated } = saveBimonthlySnapshot({
      data,
      sellers,
      comment: liveComment,
      source: "manual",
    });
    setBimonthlySnapshots(updated);
    setStatusMsg("📸 Αποθηκεύτηκε snapshot διμήνου");
  }, [data, sellers, liveComment]);

  const handleUpdateSnapshotComment = useCallback((snapshotId, comment) => {
    const updated = updateSnapshotComment(snapshotId, comment);
    setBimonthlySnapshots(updated);
    setStatusMsg("💬 Αποθηκεύτηκε το σχόλιο διμήνου");
  }, []);

  const handleDeleteSnapshot = useCallback((snapshotId) => {
    const updated = deleteBimonthlySnapshot(snapshotId);
    setBimonthlySnapshots(updated);
    setStatusMsg("🗑️ Διαγράφηκε το snapshot");
  }, []);

  const handleReset = useCallback(() => {
    if (window.confirm("RESET όλων των δεδομένων;")) {
      const { snapshots: updated } = saveBimonthlySnapshot({
        data,
        sellers,
        comment: liveComment,
        source: "reset",
      });
      setBimonthlySnapshots(updated);
      setLiveComment("");

      localStorage.removeItem(LS_KEY);
      localStorage.removeItem("sales_notes");
      setData({});
      setNotes({});
      setStatusMsg("🗑️ Έγινε RESET (κρατήθηκε snapshot)");
    }
  }, [data, sellers, liveComment]);

  const saveNote = useCallback((id, text) => {
    setNotes((prev) => ({ ...prev, [id]: text }));
  }, []);

  const renameId = useCallback((oldId, newId) => {
    setData((prev) => {
      const next = { ...prev };
      next[newId] = next[oldId] ?? 0;
      delete next[oldId];
      return next;
    });
    setNotes((prev) => {
      const next = { ...prev };
      next[newId] = next[oldId] || "";
      delete next[oldId];
      return next;
    });
    setSellers((prev) => {
      if (!(oldId in prev)) return prev;
      const next = { ...prev };
      next[newId] = next[oldId];
      delete next[oldId];
      return next;
    });
  }, []);

  const countyIdMap = useMemo(() => invertSellers(sellers), [sellers]);
  const allSellerIds = useMemo(
    () => Object.keys(sellers).map(Number).sort((a, b) => a - b),
    [sellers]
  );

  const saveSeller = useCallback((id, counties, oldId) => {
    setSellers((prev) => {
      const next = { ...prev };
      if (oldId != null && oldId !== id) delete next[oldId];
      next[id] = counties;
      return next;
    });
    if (oldId != null && oldId !== id) {
      setData((prev) => {
        const next = { ...prev };
        next[id] = next[oldId] ?? 0;
        delete next[oldId];
        return next;
      });
      setNotes((prev) => {
        const next = { ...prev };
        next[id] = next[oldId] || "";
        delete next[oldId];
        return next;
      });
    }
  }, []);

  const deleteSeller = useCallback((id) => {
    setSellers((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setData((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setNotes((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const countyIdSet = selectedCounties.length
    ? new Set(selectedCounties.flatMap((c) => countyIdMap[c] || []))
    : null;

  const toggleCounty = useCallback((name) => {
    setSelectedCounties((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  }, []);

  const statsIds = countyIdSet
    ? allSellerIds.filter((id) => countyIdSet.has(id))
    : allSellerIds;

  const filteredIds = allSellerIds.filter(
    (id) => !countyIdSet || countyIdSet.has(id)
  );

  const activeIds = filteredIds.filter((id) => !isComplete(id, data[id] || 0));
  const completedIds = filteredIds.filter((id) => isComplete(id, data[id] || 0));

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-2 md:p-4 font-light">
      {/* Header */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-3 mb-3 text-center">
        <h1 className="text-lg md:text-xl font-bold text-sky-400 uppercase tracking-wider mb-3">
          🌐 ΚΑΛΥΨΗ ΠΩΛΗΤΩΝ Β. ΕΛΛΑΔΑΣ
        </h1>
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap sm:justify-center gap-1.5">
          <ToolbarBtn icon={<Upload size={14} />} label="UPLOAD" color="bg-blue-500" onClick={() => fileRef.current?.click()} />
          <ToolbarBtn icon={<Save size={14} />} label="ΑΠΟΘΗΚΕΥΣΗ" color="bg-green-500" onClick={handleSave} />
          <ToolbarBtn icon={<Download size={14} />} label="BACKUP" color="bg-yellow-500" onClick={handleBackup} />
          <ToolbarBtn icon={<StickyNote size={14} />} label="ΣΗΜΕΙΩΣΕΙΣ" color="bg-purple-500" onClick={() => setNotesOpen(true)} />
          <ToolbarBtn icon={<Settings size={14} />} label="ΔΙΑΧΕΙΡΙΣΗ" color="bg-indigo-500" onClick={() => setManageOpen(true)} />
          <ToolbarBtn icon={<BarChart3 size={14} />} label="ΣΤΑΤΙΣΤΙΚΑ" color="bg-cyan-600" onClick={() => setStatsOpen(true)} />
          <ToolbarBtn icon={<Trash2 size={14} />} label="RESET" color="bg-red-500" onClick={handleReset} />
          <input type="file" ref={fileRef} className="hidden" onChange={handleUpload} accept=".txt" />
        </div>
        {statusMsg && (
          <div className="mt-2.5 text-xs font-medium text-emerald-300 bg-slate-900/70 inline-block px-3 py-1 rounded-md border border-slate-700">
            {statusMsg}
          </div>
        )}
      </div>

      {/* County filter — collapsible on mobile */}
      <CollapsibleSection
        title="ΦΙΛΤΡΟ ΝΟΜΩΝ"
        className="max-w-[1400px] mx-auto"
        defaultOpen={!isMobile}
        right={
          selectedCounties.length > 0 && (
            <button
              onClick={() => setSelectedCounties([])}
              className="text-[10px] font-semibold text-sky-400 hover:text-sky-300"
            >
              ΚΑΘΑΡΙΣΜΟΣ ({selectedCounties.length})
            </button>
          )
        }
      >
        <CountyFilter selected={selectedCounties} onToggle={toggleCounty} />
      </CollapsibleSection>

      {/* Map + Stats */}
      <div className="flex flex-col md:flex-row gap-3 max-w-[1400px] mx-auto mb-3">
        <div className="md:flex-1">
          <HexMap data={data} onCountyClick={setActiveCounty} selected={selectedCounties} countyIds={countyIdMap} />
        </div>
        <div className="md:w-[290px]">
          <CollapsibleSection
            title="ΣΤΑΤΙΣΤΙΚΑ ΣΤΟΧΩΝ"
            className="mb-0"
            defaultOpen={!isMobile}
          >
            <StatsPanel data={data} ids={statsIds} />
          </CollapsibleSection>
        </div>
      </div>

      {/* Seller List — Active */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2 max-w-[1400px] mx-auto pb-4">
        {activeIds.map((id) => (
          <SellerCard key={id} id={id} visits={data[id] || 0} onUpdate={updateVisit} />
        ))}
      </div>

      {/* Seller List — Completed (faded) */}
      {completedIds.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2 max-w-[1400px] mx-auto pb-10">
          {completedIds.map((id) => (
            <SellerCard key={id} id={id} visits={data[id] || 0} onUpdate={updateVisit} />
          ))}
        </div>
      )}

      {/* Footer */}
      <footer className="text-center py-5 text-[11px] text-white border-t border-slate-800 mt-4">
        ΤΑΧΜΑΖΙΔΗΣ ΓΙΩΡΓΟΣ — 2026 V 3.5 ©
      </footer>

      {/* Modals */}
      <CountyModal
        county={activeCounty}
        data={data}
        countyIds={countyIdMap}
        open={!!activeCounty}
        onClose={() => setActiveCounty(null)}
      />
      <NotesModal
        open={notesOpen}
        onClose={() => setNotesOpen(false)}
        notes={notes}
        onSaveNote={saveNote}
        onRenameId={renameId}
        allIds={allSellerIds}
      />
      <SellerManageModal
        open={manageOpen}
        onClose={() => setManageOpen(false)}
        sellers={sellers}
        onSave={saveSeller}
        onDelete={deleteSeller}
      />
      <BimonthlyStatsModal
        isOpen={statsOpen}
        onClose={() => setStatsOpen(false)}
        data={data}
        sellers={sellers}
        snapshots={bimonthlySnapshots}
        liveComment={liveComment}
        onSaveLiveComment={handleSaveLiveComment}
        onSaveManualSnapshot={handleSaveManualSnapshot}
        onUpdateComment={handleUpdateSnapshotComment}
        onDeleteSnapshot={handleDeleteSnapshot}
      />
    </div>
  );
}

function ToolbarBtn({ icon, label, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`${color} hover:opacity-90 text-white px-3 py-2 rounded-md font-semibold text-[11px] uppercase flex items-center justify-center gap-1.5 transition-opacity`}
    >
      {icon}
      {label}
    </button>
  );
}
