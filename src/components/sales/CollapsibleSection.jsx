import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CollapsibleSection({
  title,
  right,
  defaultOpen = true,
  className,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={cn(
        "bg-slate-800 rounded-xl border border-slate-700 mb-3",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-sky-400"
        >
          <ChevronDown
            size={14}
            className={cn("transition-transform", !open && "-rotate-90")}
          />
          {title}
        </button>
        {right}
      </div>
      {open && <div className="px-3 pb-3">{children}</div>}
    </div>
  );
}