'use client';

import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/lib/utils';

export default function AnalyticsPage() {
  const patients = useAppStore((state) => state.patients);
  const records = useAppStore((state) => state.records);

  const recordCount = records.length;
  const patientCount = patients.length;

  const recentRecords = useMemo(
    () => [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5),
    [records]
  );

  const diagnosisCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    records.forEach((record) => {
      counts[record.diagnosis] = (counts[record.diagnosis] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [records]);

  const monthlyRecords = useMemo(() => {
    const buckets: Record<string, number> = {};
    records.forEach((record) => {
      const key = record.date.slice(0, 7);
      buckets[key] = (buckets[key] || 0) + 1;
    });
    return Object.entries(buckets).sort((a, b) => b[0].localeCompare(a[0]));
  }, [records]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Patients</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{patientCount}</p>
          <p className="mt-3 text-sm text-slate-500">Total patients in the system</p>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Clinical Records</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{recordCount}</p>
          <p className="mt-3 text-sm text-slate-500">Records created across all patients</p>
        </div>
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Most common diagnosis</p>
          <p className="mt-4 text-2xl font-semibold text-slate-900">{diagnosisCounts[0]?.[0] || 'N/A'}</p>
          <p className="mt-3 text-sm text-slate-500">{diagnosisCounts[0] ? `${diagnosisCounts[0][1]} times` : 'No records yet'}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Monthly Visits</h2>
              <p className="mt-1 text-sm text-slate-500">Activity by month</p>
            </div>
          </div>
          <div className="space-y-3">
            {monthlyRecords.length === 0 ? (
              <p className="text-sm text-slate-500">No visits yet.</p>
            ) : (
              monthlyRecords.map(([month, count]) => (
                <div key={month} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-4 text-sm text-slate-700">
                    <span>{formatDate(`${month}-01`)}</span>
                    <span className="font-semibold text-slate-900">{count} visits</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-xl font-semibold text-slate-900">Top Diagnoses</h2>
            <p className="mt-1 text-sm text-slate-500">Most frequent conditions</p>
          </div>
          <div className="space-y-3">
            {diagnosisCounts.length === 0 ? (
              <p className="text-sm text-slate-500">No diagnosis data yet.</p>
            ) : (
              diagnosisCounts.map(([diagnosis, count]) => (
                <div key={diagnosis} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-4 text-sm text-slate-700">
                    <span>{diagnosis}</span>
                    <span className="font-semibold text-slate-900">{count}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-slate-900">Recent Records</h2>
          <p className="mt-1 text-sm text-slate-500">Latest clinical activity in the app</p>
        </div>
        <div className="space-y-4">
          {recentRecords.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center text-slate-500">No records available yet.</div>
          ) : (
            recentRecords.map((record) => (
              <div key={record.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center">
                  <div>
                    <p className="font-semibold text-slate-900">{record.diagnosis}</p>
                    <p className="text-sm text-slate-500">{formatDate(record.date)} · {record.reason}</p>
                  </div>
                  <span className="rounded-2xl bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Patient ID {record.patientId}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
