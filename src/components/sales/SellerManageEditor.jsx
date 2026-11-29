import React from "react";
import { Input } from "@/components/ui/input";
import { hexLayout } from "@/lib/salesConfig";
import { Save, Trash2 } from "lucide-react";

export default function SellerManageEditor({
  showIdInput,
  idValue,
  onIdChange,
  counties,
  onToggleCounty,
  editingId,
  onSave,
  onDelete,
}) {
  return (
    <div className="flex flex-col gap-2">
      {showIdInput && (
        <div className="flex items-center gap-2">
          <Input
            type="number"
            autoFocus
            placeholder="Εισαγωγή νέου κωδικού πωλητή (ID)..."
            value={idValue}
            onChange={(event) => onIdChange(event.target.value)}
            className="bg-sales-surface border-sales-accent text-sales-foreground placeholder:text-sales-placeholder"
          />
        </div>
      )}

      <p className="text-[10px] text-sales-muted uppercase tracking-wide">
        {editingId != null
          ? `Νομοί που καλύπτει ο κωδικός #${editingId}`
          : "Νομοί που καλύπτει ο κωδικός"}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-2 h-64 overflow-y-auto border border-sales-border rounded-lg p-3 bg-sales-surface/50">
        {hexLayout.map(({ n: county }) => (
          <label
            key={county}
            className="flex items-center gap-2 text-[11px] text-sales-detail cursor-pointer select-none hover:text-white"
          >
            <input
              type="checkbox"
              checked={counties.includes(county)}
              onChange={() => onToggleCounty(county)}
              className="accent-sales-accent w-3.5 h-3.5 shrink-0"
            />
            <span className="truncate">{county}</span>
          </label>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={!idValue}
          className="flex-1 bg-sales-success hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-sales-foreground px-3 py-2 rounded-md font-semibold text-[11px] uppercase flex items-center justify-center gap-1.5 transition-opacity"
        >
          <Save size={14} /> Αποθήκευση
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={editingId == null}
          className="flex-1 bg-sales-danger hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-sales-foreground px-3 py-2 rounded-md font-semibold text-[11px] uppercase flex items-center justify-center gap-1.5 transition-opacity"
        >
          <Trash2 size={14} /> Διαγραφή κωδικού
        </button>
      </div>
    </div>
  );
}