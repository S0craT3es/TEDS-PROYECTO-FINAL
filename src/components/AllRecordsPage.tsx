'use client';

import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/lib/utils';

export default function AllRecordsPage() {
  const records = useAppStore((state) => state.records);
  const patients = useAppStore((state) => state.patients);
  const openRecord = useAppStore((state) => state.openRecord);
  const editRecord = useAppStore((state) => state.editRecord);
  const openDeleteModal = useAppStore((state) => state.openDeleteModal);

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [records]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Clinical Records</h1>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-[0.12em] text-[11px]">
                {['Patient', 'Date', 'Diagnosis', 'Treatment', 'Reason', ''].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-left font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10">
                    <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-10 text-center text-slate-500">
                      <div className="mb-3 text-lg font-semibold text-slate-900">No records</div>
                      <p>Clinical records will appear here after you create them.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedRecords.map((record) => {
                  const patient = patients.find((item) => item.id === record.patientId);
                  return (
                    <tr key={record.id} className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer" onClick={() => openRecord(record.id)}>
                      <td className="px-4 py-4 font-medium text-slate-900">{patient?.fullName || 'Unknown'}</td>
                      <td className="px-4 py-4 text-slate-500">{formatDate(record.date)}</td>
                      <td className="px-4 py-4">{record.diagnosis}</td>
                      <td className="px-4 py-4 text-slate-500 truncate max-w-[220px]">{record.treatment}</td>
                      <td className="px-4 py-4 text-slate-500">{record.reason}</td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2 justify-end" onClick={(event) => event.stopPropagation()}>
                          <button type="button" onClick={() => editRecord(record.id)} className="rounded-2xl bg-slate-50 p-2 text-slate-600 transition hover:bg-slate-100">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </button>
                          <button type="button" onClick={() => openDeleteModal('record', record.id)} className="rounded-2xl bg-slate-50 p-2 text-red-500 transition hover:bg-slate-100">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
