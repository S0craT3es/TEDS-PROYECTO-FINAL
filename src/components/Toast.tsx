'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

export default function Toast() {
  const toastMessage = useAppStore((state) => state.toastMessage);
  const clearToast = useAppStore((state) => state.clearToast);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      clearToast();
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage, clearToast]);

  if (!toastMessage) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-2xl shadow-slate-900/10">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
