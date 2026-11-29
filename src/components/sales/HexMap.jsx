import React, { useRef, useEffect, useState, useCallback } from "react";
import { hexLayout, countyIds, getTarget, getCoverage } from "@/lib/salesConfig";

// Pointy-top hexagons (rotated 90°) → tessellate tightly in honeycomb
const HW = 70; // hex width
const HH = 80; // hex height (≈ regular: W/H = 0.875)
const S = HW; // horizontal step = hex width
const V = 60; // vertical step = 0.75 * hex height
const GRID_W = 630;
const GRID_H = 360;

const HEX = "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";
const regionFill = {
  thrace: "#7C2D12",
  mac: "#1E3A8A",
  thess: "#064E3B",
};
const regionBorder = {
  thrace: "#F97316",
  mac: "#3B82F6",
  thess: "#10B981",
};
const INNER_RED = "#EF4444";

export default function HexMap({ data, onCountyClick, selected = [], countyIds: countyMap = countyIds }) {
  const wrapperRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [tooltip, setTooltip] = useState(null);

  const recalcScale = useCallback(() => {
    if (wrapperRef.current && window.innerWidth >= 900) {
      setScale(wrapperRef.current.clientWidth / GRID_W);
    } else {
      setScale(1);
    }
  }, []);

  useEffect(() => {
    recalcScale();
    window.addEventListener("resize", recalcScale);
    return () => window.removeEventListener("resize", recalcScale);
  }, [recalcScale]);

  return (
    <div className="bg-slate-800 rounded-xl p-3 border border-slate-700 flex flex-col">
      <p className="text-center text-[10px] text-slate-500 mb-2 uppercase tracking-wider">
        ΠΑΤΗΣΤΕ ΝΟΜΟ → ΛΕΠΤΟΜΕΡΕΙΕΣ
      </p>

      <div
        ref={wrapperRef}
        className="w-full overflow-x-auto md:overflow-x-hidden relative"
        style={{ height: window.innerWidth >= 900 ? Math.round(GRID_H * scale) : GRID_H }}
      >
        <div
          className="relative mx-auto"
          style={{
            width: GRID_W,
            height: GRID_H,
            transformOrigin: "top left",
            transform: `scale(${scale})`,
          }}
        >
          {hexLayout.map(({ n, col, row, r }) => {
            const ids = countyMap[n] || [];
            const pct = ids.length
              ? (ids.reduce((s, id) => {
                  const v = data[id] || 0;
                  return s + Math.min(1, v / getTarget(id));
                }, 0) /
                  ids.length) *
                100
              : 0;

            return (
              <div
                key={n}
                onClick={() => {
                  setTooltip(null);
                  onCountyClick(n);
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") {
                    setTooltip({ name: n, x: e.clientX, y: e.clientY });
                  }
                }}
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse") return;
                  setTooltip((t) => (t ? { ...t, x: e.clientX, y: e.clientY } : null));
                }}
                onPointerLeave={() => setTooltip(null)}
                className="absolute cursor-pointer transition-all duration-200 hover:scale-110 hover:z-20"
                style={{
                  width: HW,
                  height: HH,
                  left: col * S + (row % 2) * (S / 2),
                  top: row * V,
                  opacity: selected.length > 0 && !selected.includes(n) ? 0.2 : 1,
                }}
              >
                {/* outer colored border ring (darker shade) */}
                <div className="absolute inset-0" style={{ background: regionBorder[r], clipPath: HEX }} />
                {/* colored interior */}
                <div className="absolute inset-[3px]" style={{ background: regionFill[r], clipPath: HEX }} />
                {/* inner muted-red concentric hex outline */}
                <div className="absolute inset-[8px]" style={{ background: INNER_RED, clipPath: HEX }} />
                <div className="absolute inset-[10px]" style={{ background: regionFill[r], clipPath: HEX }} />
                {/* content */}
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center text-white text-center text-[8.5px] font-bold gap-0.5"
                  style={{ textShadow: "0 1px 3px rgba(0,0,0,.8)" }}
                >
                  {n}
                  <div className="w-[46px] h-1 bg-black/40 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct.toFixed(0)}%`,
                        background: "linear-gradient(90deg,#ff3333,#facc15,#22c55e)",
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && <HexTooltip name={tooltip.name} x={tooltip.x} y={tooltip.y} data={data} countyMap={countyMap} />}

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-3 mt-3">
        {[
          { label: "Θράκη", color: "#F97316" },
          { label: "Μακεδονία", color: "#3B82F6" },
          { label: "Θεσσαλία", color: "#10B981" },
          { label: "Πλήρης", color: "#22c55e" },
          { label: "Μερική", color: "#facc15" },
          { label: "Καμία", color: "#ff3333" },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

function HexTooltip({ name, x, y, data, countyMap }) {
  const ids = countyMap[name] || [];
  const cov = getCoverage(name, data, ids);
  const cc = cov.covered === cov.total ? "#22c55e" : cov.covered > 0 ? "#facc15" : "#ff3333";

  return (
    <div
      className="fixed z-[1000] bg-slate-950 border border-sky-400 p-3 rounded-lg text-[11px] pointer-events-none shadow-xl min-w-[180px]"
      style={{ left: x + 15, top: y + 15 }}
    >
      <div className="flex justify-between mb-1">
        <span className="font-bold text-white">{name}</span>
        <span style={{ color: cc }} className="font-bold">{cov.pct}%</span>
      </div>
      <hr className="border-slate-700 mb-2" />
      <div className={ids.length > 8 ? "grid grid-cols-2 gap-1" : "flex flex-col gap-1"}>
        {ids.map((id) => {
          const v = data[id] || 0;
          const tgt = getTarget(id);
          const cls = v >= tgt ? "text-green-500 font-bold" : v > 0 ? "text-yellow-400 font-semibold" : "text-red-500 font-semibold";
          return (
            <div key={id}>
              ID <span className="font-bold text-white">{id}</span>:{" "}
              <span className={cls}>{v}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
