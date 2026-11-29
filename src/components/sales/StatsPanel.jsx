import React from "react";
import { getTarget } from "@/lib/salesConfig";

export default function StatsPanel({ data, ids }) {
  const list = ids || [];
  const tradIds = list.filter((id) => id < 200);
  const fragIds = list.filter((id) => id >= 200);

  let tS = 0, fS = 0, tC = 0, fC = 0;
  tradIds.forEach((id) => { const v = data[id] || 0; tS += v; if (v >= getTarget(id)) tC++; });
  fragIds.forEach((id) => { const v = data[id] || 0; fS += v; if (v >= getTarget(id)) fC++; });

  const tTarget = tradIds.length * 16;
  const fTarget = fragIds.length * 22;
  const totalTarget = tTarget + fTarget;
  const totalVisits = tS + fS;

  const totalPerc = totalTarget ? ((totalVisits / totalTarget) * 100).toFixed(1) : "0.0";
  const pc = parseFloat(totalPerc);
  const col = pc >= 75 ? "#22c55e" : pc >= 40 ? "#facc15" : "#ff3333";

  const allIds = [...tradIds, ...fragIds];
  const zeroCount = allIds.filter((id) => (data[id] || 0) === 0).length;
  const zeroPct = allIds.length ? Math.round((zeroCount / allIds.length) * 100) : 0;

  return (
    <div>
      <table className="w-full border-collapse bg-slate-900 rounded-lg overflow-hidden">
        <thead>
          <tr className="text-sky-400 text-[10px] font-extrabold">
            <td className="p-2 text-center">ΚΑΤ.</td>
            <td className="p-2 text-center">ΕΠΙΣΚ.</td>
            <td className="p-2 text-center">ΥΠΟΛ.</td>
            <td className="p-2 text-center">ΚΑΛ.</td>
            <td className="p-2 text-center">%</td>
          </tr>
        </thead>
        <tbody>
          <tr className="text-yellow-400 border-t border-slate-800">
            <td className="p-2 text-center text-[13px]">TRAD</td>
            <td className="p-2 text-center text-[13px]">{tS}</td>
            <td className="p-2 text-center text-[13px]">{Math.max(0, tTarget - tS)}</td>
            <td className="p-2 text-center text-[13px]">{tC}/{tradIds.length}</td>
            <td className="p-2 text-center text-[13px]">{tTarget ? ((tS / tTarget) * 100).toFixed(0) : 0}%</td>
          </tr>
          <tr className="text-sky-400 border-t border-slate-800">
            <td className="p-2 text-center text-[13px]">FRAG</td>
            <td className="p-2 text-center text-[13px]">{fS}</td>
            <td className="p-2 text-center text-[13px]">{Math.max(0, fTarget - fS)}</td>
            <td className="p-2 text-center text-[13px]">{fC}/{fragIds.length}</td>
            <td className="p-2 text-center text-[13px]">{fTarget ? ((fS / fTarget) * 100).toFixed(0) : 0}%</td>
          </tr>
        </tbody>
      </table>

      {/* IDs still at 0 */}
      <div className="mt-3 flex items-center justify-between bg-slate-900 rounded-lg px-3 py-2 border border-red-900/60">
        <span className="text-[10px] text-slate-400 uppercase tracking-wide">ΣΤΟ 0</span>
        <span className="text-[15px] font-bold text-red-400">
          {zeroCount} <span className="text-[11px] text-slate-500 font-semibold">({zeroPct}%)</span>
        </span>
      </div>

      <div className="mt-3">
        <div className="flex justify-between text-[10px] text-slate-400 mb-1">
          <span>ΣΥΝΟΛΙΚΗ ΠΡΟΟΔΟΣ</span>
          <span className="font-bold" style={{ color: col }}>{totalPerc}%</span>
        </div>
        <div className="bg-slate-900 rounded h-[7px] overflow-hidden">
          <div
            className="h-full rounded transition-all duration-300"
            style={{ width: `${totalPerc}%`, background: col }}
          />
        </div>
      </div>
    </div>
  );
}