'use client';

import { useAppStore } from '@/store/useAppStore';

export default function ConfirmModal() {
  const deleteModal = useAppStore((state) => state.deleteModal);
  const closeDeleteModal = useAppStore((state) => state.closeDeleteModal);
  const confirmDelete = useAppStore((state) => state.confirmDelete);

  if (!deleteModal) return null;

  const title = deleteModal.type === 'patient' ? 'Delete Patient' : 'Delete Record';
  const body =
    deleteModal.type === 'patient'
      ? 'Are you sure you want to delete this patient? All associated records will also be deleted.'
      : 'Are you sure you want to delete this clinical record? This action cannot be undone.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm px-4">
      <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-2xl">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 mb-6">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6 text-red-600">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </div>
        <div className="mb-2 text-xl font-semibold text-slate-900">{title}</div>
        <p className="text-sm leading-6 text-slate-500">{body}</p>
        <div className="mt-8 flex justify-end gap-3">
          <button
            type="button"
            onClick={closeDeleteModal}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            className="rounded-2xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
