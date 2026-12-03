"use client";

import React, { useEffect } from 'react';

export interface ToastItem { key: string; title: string }

// A small strip at the top. Only used when an achievement lands, so it stays rare.
export default function AchievementToast({ toast, onDone }: { toast: ToastItem | null; onDone: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(onDone, 3200);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast?.key]);

  if (!toast) return null;
  return (
    <div key={toast.key} className="absolute top-4 inset-x-4 z-[80] animate-fade pointer-events-none" role="status" aria-live="polite">
      <div className="rounded-md bg-stone-100 text-stone-900 px-4 py-2.5 flex items-baseline justify-between gap-3">
        <p className="text-sm font-bold truncate">{toast.title}</p>
        <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500 shrink-0">Achievement</p>
      </div>
    </div>
  );
}
