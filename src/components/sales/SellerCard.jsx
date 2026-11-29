 import React from "react";
import { isComplete } from "@/lib/salesConfig";
import { Minus, Plus } from "lucide-react";

export default function SellerCard({ id, visits, onUpdate }) {
  const complete = isComplete(id, visits);
  const statusColor = complete
    ? "text-green-500"
    : visits > 0
    ? "text-yellow-400"
    : "text-red-500";

  return (
    <div
      className={`flex items-center justify-between bg-slate-800 px-2.5 py-2 rounded-lg border border-slate-700 transition-all duration-300 ${
        complete ? "opacity-45 hover:opacity-85" : ""
      }`}
    >
      <span className="text-[13px] font-bold text-white">{id}</span>
      <span className={`text-[15px] font-bold ${statusColor}`}>{visits}</span>
      <div className="flex gap-1">
        <button
          onClick={() => onUpdate(id, -1)}
          className="w-[26px] h-[26px] rounded-md bg-red-500 hover:bg-red-400 flex items-center justify-center text-white transition-colors"
        >
          <Minus size={14} strokeWidth={3} />
        </button>
        <button
          onClick={() => onUpdate(id, 1)}
          className="w-[26px] h-[26px] rounded-md bg-green-500 hover:bg-green-400 flex items-center justify-center text-white transition-colors"
        >
          <Plus size={14} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
}