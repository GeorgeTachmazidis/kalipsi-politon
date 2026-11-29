import React, { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Pencil, Check, X, Search, StickyNote } from "lucide-react";

export default function NotesModal({ open, onClose, notes, onSaveNote, onRenameId, allIds = [] }) {
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editIdValue, setEditIdValue] = useState("");
  const [editNoteValue, setEditNoteValue] = useState("");
  const titleRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setSearch("");
      setEditingId(null);
    }
  }, [open]);

  // All IDs from the roster + any extra IDs that have notes (renamed ones)
  const noteOnlyIds = Object.keys(notes)
    .map(Number)
    .filter((id) => !allIds.includes(id));
  const combinedIds = [...new Set([...allIds, ...noteOnlyIds])].sort((a, b) => a - b);

  const filteredIds = combinedIds.filter(
    (id) => search === "" || id.toString().startsWith(search)
  );

  const startEdit = (id) => {
    setEditingId(id);
    setEditIdValue(String(id));
    setEditNoteValue(notes[id] || "");
  };

  const saveEdit = () => {
    if (editingId === null) return;
    const newId = parseInt(editIdValue);
    if (isNaN(newId) || newId <= 0) return;

    // If ID changed, rename the note key and visits data
    if (newId !== editingId) {
      onRenameId(editingId, newId);
    }
    onSaveNote(newId, editNoteValue);
    setEditingId(null);
  };

  const cancelEdit = () => setEditingId(null);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          titleRef.current?.focus({ preventScroll: true });
        }}
        className="bg-slate-800 border-sky-400 text-white max-w-lg max-h-[85vh] flex flex-col"
      >
        <DialogHeader>
          <DialogTitle ref={titleRef} tabIndex={-1} className="text-sky-400 text-lg flex items-center gap-2 outline-none">
            <StickyNote size={20} />
            ΣΗΜΕΙΩΣΕΙΣ ΠΩΛΗΤΩΝ
          </DialogTitle>
        </DialogHeader>

        <div className="relative mb-2">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <Input
            placeholder="Αναζήτηση ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-700 text-white placeholder:text-slate-500"
          />
        </div>

        <div className="overflow-y-auto flex-1 space-y-1.5 pr-1">
          {filteredIds.map((id) => {
            const isEditing = editingId === id;
            const hasNote = !!(notes[id] && notes[id].trim());

            return (
              <div
                key={id}
                className={`rounded-lg border px-3 py-2 transition-colors ${
                  hasNote ? "bg-slate-900/80 border-sky-400/30" : "bg-slate-900/40 border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  {isEditing ? (
                    <input
                      type="number"
                      value={editIdValue}
                      onChange={(e) => setEditIdValue(e.target.value)}
                      className="w-20 bg-slate-950 border border-sky-400 rounded px-2 py-0.5 text-sm font-bold text-white outline-none"
                    />
                  ) : (
                    <span className="text-sm font-bold text-white">{id}</span>
                  )}
                  {!isEditing ? (
                    <button
                      onClick={() => startEdit(id)}
                      className="text-slate-400 hover:text-sky-400 transition-colors p-1"
                    >
                      <Pencil size={14} />
                    </button>
                  ) : (
                    <div className="flex gap-1">
                      <button onClick={saveEdit} className="text-green-400 hover:text-green-300 transition-colors p-1">
                        <Check size={14} />
                      </button>
                      <button onClick={cancelEdit} className="text-red-400 hover:text-red-300 transition-colors p-1">
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <textarea
                    autoFocus
                    value={editNoteValue}
                    onChange={(e) => setEditNoteValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); saveEdit(); }
                      if (e.key === "Escape") cancelEdit();
                    }}
                    placeholder="Όνομα, τηλέφωνο, σχόλια..."
                    rows={2}
                    className="w-full bg-slate-950 border border-slate-600 rounded-md px-2 py-1.5 text-[12px] text-white placeholder:text-slate-500 outline-none focus:border-sky-400 resize-none"
                  />
                ) : (
                  <p className={`text-[11px] leading-relaxed ${hasNote ? "text-slate-300" : "text-slate-600 italic"}`}>
                    {hasNote ? notes[id] : "Χωρίς σημείωση"}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}