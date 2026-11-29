import React from "react";
import { hexLayout } from "@/lib/salesConfig";

export default function CountyFilter({ selected, onToggle }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {hexLayout.map(({ n }) => {
        const active = selected.includes(n);
        return (
          <button
            key={n}
            onClick={() => onToggle(n)}
            className={`px-2 py-1 rounded-md text-[10px] font-semibold border transition-colors ${
              active
                ? "bg-sky-500 border-sky-400 text-white"
                : "bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500"
            }`}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}