"use client";

import { useEffect } from "react";

export interface ToastData {
  message: string;
  emphasis?: string;
}

export default function Toast({
  toast,
  onClose,
  autoHideMs = 9000,
}: {
  toast: ToastData | null;
  onClose: () => void;
  autoHideMs?: number;
}) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, autoHideMs);
    return () => clearTimeout(t);
  }, [toast, autoHideMs, onClose]);

  if (!toast) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
      <div className="card flex max-w-md items-start gap-3 px-4 py-3 shadow-[4px_4px_0_0_var(--color-ink)]">
        <span className="mt-0.5 text-hotpink" aria-hidden>
          ★
        </span>
        <p className="text-sm leading-snug">
          {toast.emphasis && (
            <span className="font-bold text-electric">{toast.emphasis} </span>
          )}
          {toast.message}
        </p>
        <button
          onClick={onClose}
          aria-label="Dismiss"
          className="ml-1 text-ink-faint hover:text-ink"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
