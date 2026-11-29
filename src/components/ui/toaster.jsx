import React, { useState, useEffect } from "react";

let listeners = [];
let toastQueue = [];

export const toast = {
  success: (msg) => notify(msg, "bg-emerald-600 border-emerald-400"),
  error: (msg) => notify(msg, "bg-red-600 border-red-400"),
  info: (msg) => notify(msg, "bg-sky-600 border-sky-400"),
};

function notify(message, style) {
  const id = Date.now() + Math.random();
  toastQueue = [...toastQueue, { id, message, style }];
  listeners.forEach((fn) => fn(toastQueue));
  setTimeout(() => {
    toastQueue = toastQueue.filter((t) => t.id !== id);
    listeners.forEach((fn) => fn(toastQueue));
  }, 2600);
}

export function Toaster() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    listeners.push(setItems);
    return () => {
      listeners = listeners.filter((fn) => fn !== setItems);
    };
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {items.map((t) => (
        <div
          key={t.id}
          className={`${t.style} border text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-xl`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}