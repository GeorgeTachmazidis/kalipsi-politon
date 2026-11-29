import React from "react";
import { countyIds, getTarget } from "@/lib/salesConfig";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function CountyModal({ county, data, open, onClose, countyIds: countyMap = countyIds }) {
  if (!county) return null;

  const ids = countyMap[county] || [];
  const totalTarget = ids.reduce((s, id) => s + getTarget(id), 0);
  const totalVisits = ids.reduce((s, id) => s + (data[id] || 0), 0);
  const pct = totalTarget ? Math.round((totalVisits / totalTarget) * 100) : 0;
  const cc = pct >= 100 ? "#22c55e" : totalVisits > 0 ? "#facc15" : "#ff3333";

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800 border-sky-400 text-white max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-sky-400 text-lg">ΝΟΜΟΣ {county}</DialogTitle>
          <p className="text-[11px] text-slate-400">
            <span style={{ color: cc }} className="font-bold">{pct}% κάλυψη</span> — {totalVisits}/{totalTarget} επισκέψεις
          </p>
        </DialogHeader>

        <div className={ids.length > 8 ? "grid grid-cols-2 gap-2" : "flex flex-col gap-2"}>
          {ids.map((id) => {
            const v = data[id] || 0;
            const tgt = getTarget(id);
            const col = v >= tgt ? "#22c55e" : v > 0 ? "#facc15" : "#ff3333";
            return (
              <div
                key={id}
                className="flex justify-between items-center bg-slate-900 px-3 py-2 rounded-lg border border-slate-700"
              >
                <span className="text-[12px] text-slate-400">
                  ID {id} <span className="text-[10px] text-slate-600">/ {tgt}</span>
                </span>
                <span className="text-[17px] font-bold" style={{ color: col }}>
                  {v}
                </span>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}