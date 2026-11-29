import React from "react";

export default function SellerManageList({ ids, sellers, editingId, onEdit }) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-1 pr-1">
      {ids.map((id) => (
        <button
          type="button"
          key={id}
          onClick={() => onEdit(id)}
          className={`w-full flex items-start justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left transition-colors ${
            editingId === id
              ? "bg-sales-selected border-sales-accent"
              : "bg-sales-surface border-sales-border hover:border-sales-placeholder"
          }`}
        >
          <span className="text-[12px] font-bold text-sales-foreground shrink-0">{id}</span>
          <span className="text-[10px] text-sales-muted text-right leading-tight">
            {(sellers[id] || []).join(", ") || "—"}
          </span>
        </button>
      ))}
    </div>
  );
}