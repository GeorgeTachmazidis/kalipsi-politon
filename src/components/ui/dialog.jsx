import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Dialog({ open, onOpenChange, children }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onOpenChange?.(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        onClick={() => onOpenChange?.(false)}
      />
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child, { onClose: () => onOpenChange?.(false) })
          : child
      )}
    </div>
  );
}

export function DialogContent({ className, children, onClose, onOpenAutoFocus }) {
  useEffect(() => {
    onOpenAutoFocus?.({ preventDefault: () => {} });
  }, []);

  return (
    <div
      className={cn(
        "relative z-50 w-full rounded-xl border p-5 shadow-2xl",
        className
      )}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3.5 top-3.5 rounded-md p-1 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
      >
        <X size={16} />
      </button>
      {children}
    </div>
  );
}

export function DialogHeader({ className, children }) {
  return <div className={cn("flex flex-col space-y-1 mb-3 pr-6", className)}>{children}</div>;
}

export const DialogTitle = React.forwardRef(({ className, children, ...props }, ref) => (
  <h2 ref={ref} className={cn("font-bold leading-none tracking-tight", className)} {...props}>
    {children}
  </h2>
));
DialogTitle.displayName = "DialogTitle";