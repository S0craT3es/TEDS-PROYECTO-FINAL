'use client';

import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/lib/utils';

export default function RecordDetail() {
  const currentRecordId = useAppStore((state) => state.currentRecordId);
  const records = useAppStore((state) => state.records);
  const patients = useAppStore((state) => state.patients);
  const openPatient = useAppStore((state) => state.openPatient);
  const editRecord = useAppStore((state) => state.editRecord);
  const openDeleteModal = useAppStore((state) => state.openDeleteModal);
  const navigate = useAppStore((state) => state.navigate);

  const record = useMemo(() => records.find((item) => item.id === currentRecordId) ?? null, [records, currentRecordId]);
  const patient = useMemo(() => record ? patients.find((item) => item.id === record.patientId) ?? null : null, [patients, record]);

  if (!record) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
        <div className="text-lg font-semibold text-slate-900">Record not found</div>
        <p className="mt-2">Select another record from the list.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button type="button" onClick={() => navigate('patient-profile')} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Patient
      </button>
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">{record.diagnosis}</h1>
            <p className="mt-2 text-sm text-slate-500">{formatDate(record.date)} · {patient?.fullName || 'Unknown patient'}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => editRecord(record.id)} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
              Edit
            </button>
            <button type="button" onClick={() => openDeleteModal('record', record.id)} className="rounded-2xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600">
              Delete
            </button>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Reason for Visit</div>
            <p className="text-sm text-slate-700">{record.reason}</p>
          </div>
          <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Date</div>
            <p className="text-sm text-slate-700">{formatDate(record.date)}</p>
          </div>
          <div className="md:col-span-2 rounded-[24px] border border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Diagnosis</div>
            <p className="text-sm font-semibold text-slate-900">{record.diagnosis}</p>
          </div>
          <div className="md:col-span-2 rounded-[24px] border border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Treatment Performed</div>
            <p className="text-sm text-slate-700">{record.treatment}</p>
          </div>
          {record.materials ? (
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Materials Used</div>
              <p className="text-sm text-slate-700">{record.materials}</p>
            </div>
          ) : null}
          {record.notes ? (
            <div className="md:col-span-2 rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Clinical Notes</div>
              <div className="rounded-2xl bg-white p-4 text-sm text-slate-700 border border-slate-100">{record.notes}</div>
            </div>
          ) : null}

          {/* GALERÍA DE ATTACHMENTS / IMÁGENES CLÍNICAS */}
          {record.images && record.images.length > 0 ? (
            <div className="md:col-span-2 rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <div className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Attachments / X-Rays ({record.images.length})
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {record.images.map((imgBase64, index) => (
                  <div 
                    key={index} 
                    className="group relative aspect-square rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow transition"
                  >
                    <img 
                      src={imgBase64} 
                      alt={`Clinical evidence ${index + 1}`} 
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    {/* Botón opcional para abrir en pestaña nueva (Base64 directo) */}
                    <a
                      href={imgBase64}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-3 right-3 rounded-xl bg-slate-900/80 backdrop-blur-sm p-2 text-white opacity-0 group-hover:opacity-100 transition"
                      title="Open full size"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
        {patient ? (
          <button
            type="button"
            onClick={() => openPatient(patient.id)}
            className="mt-6 flex items-center gap-3 rounded-2xl bg-teal-50 px-4 py-4 text-sm font-semibold text-teal-700 transition hover:bg-teal-100"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-teal-600 text-white">{patient.fullName.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
            <span>View full patient profile →</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}