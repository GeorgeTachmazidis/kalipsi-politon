import React, { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import SellerManageEditor from "@/components/sales/SellerManageEditor";
import SellerManageList from "@/components/sales/SellerManageList";
import { RefreshCw, Plus, X } from "lucide-react";

export default function SellerManageModal({ open, onClose, sellers, onSave, onDelete }) {
  const [idValue, setIdValue] = useState("");
  const [counties, setCounties] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setIdValue("");
      setCounties([]);
      setEditingId(null);
      setEditorOpen(false);
    }
  }, [open]);

  const ids = Object.keys(sellers).map(Number).sort((a, b) => a - b);

  const startEdit = (id) => {
    setEditingId(id);
    setIdValue(String(id));
    setCounties(sellers[id] || []);
    setEditorOpen(true);
  };

  const toggleEditor = () => {
    setEditorOpen((prev) => !prev);
    setEditingId(null);
    setIdValue("");
    setCounties([]);
  };

  const toggleCounty = (c) => {
    setCounties((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const handleSave = () => {
    const newId = parseInt(idValue);
    if (isNaN(newId) || newId <= 0) return;
    onSave(newId, counties, editingId);
    setIdValue("");
    setCounties([]);
    setEditingId(null);
    setEditorOpen(false);
  };

  const handleDelete = () => {
    if (editingId == null) return;
    onDelete(editingId);
    setIdValue("");
    setCounties([]);
    setEditingId(null);
    setEditorOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        ref={dialogRef}
        tabIndex={-1}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          dialogRef.current?.focus({ preventScroll: true });
        }}
        className="bg-sales-panel border-sales-accent text-sales-foreground max-w-lg h-[100dvh] sm:h-[95vh] flex flex-col gap-1.5 overflow-hidden p-3 sm:p-5"
      >
        <DialogHeader className="shrink-0">
          <DialogTitle className="text-sales-accent text-base flex items-center gap-2">
            <RefreshCw size={18} />
            ΔΙΑΧΕΙΡΙΣΗ ΠΩΛΗΤΩΝ
          </DialogTitle>
        </DialogHeader>

        <div id="seller-management-editor" className={editorOpen ? "shrink-0" : "hidden sm:block sm:shrink-0"}>
          <SellerManageEditor
            idValue={idValue}
            onIdChange={setIdValue}
            counties={counties}
            onToggleCounty={toggleCounty}
            editingId={editingId}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 mt-1">
          <p className="text-[10px] text-sales-muted uppercase tracking-wide">
            Όλοι οι κωδικοί ({ids.length})
            <span className="hidden sm:inline"> — πάτησε για επεξεργασία</span>
          </p>
          <button
            type="button"
            onClick={toggleEditor}
            aria-expanded={editorOpen}
            aria-controls="seller-management-editor"
            className="sm:hidden shrink-0 flex items-center gap-1 rounded-md border border-sales-border bg-sales-surface text-sales-accent px-2 py-1.5 text-[11px] font-semibold"
          >
            {editorOpen ? <X size={14} /> : <Plus size={14} />}
            {editorOpen ? "Ακύρωση" : "Νέος κωδικός"}
          </button>
        </div>
        <SellerManageList ids={ids} sellers={sellers} editingId={editingId} onEdit={startEdit} />
      </DialogContent>
    </Dialog>
  );
}