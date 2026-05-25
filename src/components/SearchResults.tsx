'use client';

import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { formatDate, getAvatarClass, getInitials, highlightText } from '@/lib/utils';

export default function SearchResults() {
  const patients = useAppStore((state) => state.patients);
  const records = useAppStore((state) => state.records);
  const searchQuery = useAppStore((state) => state.searchQuery);
  const openPatient = useAppStore((state) => state.openPatient);
  const openRecord = useAppStore((state) => state.openRecord);

  const results = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { patients: [], diagnoses: [], treatments: [] };
    const matchedPatients = patients.filter(
      (patient) =>
        patient.fullName.toLowerCase().includes(q) ||
        patient.phone?.toLowerCase().includes(q) ||
        patient.id.toLowerCase().includes(q)
    );
    const matchedByDiag = records.filter((record) => record.diagnosis.toLowerCase().includes(q));
    const matchedByTreat = records.filter((record) => record.treatment.toLowerCase().includes(q));
    return {
      patients: matchedPatients,
      diagnoses: [...new Map(matchedByDiag.map((record) => [record.id, record])).values()],
      treatments: [...new Map(matchedByTreat.map((record) => [record.id, record])).values()],
    };
  }, [patients, records, searchQuery]);

  const showNoResults = !results.patients.length && !results.diagnoses.length && !results.treatments.length;

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 text-sm font-semibold text-slate-900">Search Results</div>
        <div className="text-sm text-slate-500">Showing results for "{searchQuery}"</div>
      </div>
      {showNoResults ? (
        <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-16 text-center text-slate-500">
          <div className="mb-3 text-lg font-semibold text-slate-900">No results found</div>
          <p>Try a different search term — name, diagnosis, or treatment.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {results.patients.length > 0 && (
            <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-3 text-sm font-semibold text-slate-900">
                <span>Patients</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">{results.patients.length}</span>
              </div>
              <div className="space-y-3">
                {results.patients.map((patient) => (
                  <button
                    key={patient.id}
                    type="button"
                    onClick={() => openPatient(patient.id)}
                    className="w-full rounded-[24px] border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-teal-300"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-semibold ${getAvatarClass(patient.fullName)}`}>
                        {getInitials(patient.fullName)}
                      </div>
                      <div className="min-w-0">
                        <div
                          className="font-medium text-slate-900"
                          dangerouslySetInnerHTML={{ __html: highlightText(patient.fullName, searchQuery) }}
                        />
                        <div className="text-xs text-slate-500">
                          {patient.age}y · {patient.gender} · {patient.phone || 'No phone'}
                        </div>
                      </div>
                      <div className="ml-auto text-slate-400">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
          {results.diagnoses.length > 0 && (
            <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-3 text-sm font-semibold text-slate-900">
                <span>Diagnoses</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">{results.diagnoses.length}</span>
              </div>
              <div className="space-y-3">
                {results.diagnoses.map((record) => {
                  const patient = patients.find((item) => item.id === record.patientId);
                  return (
                    <button
                      key={record.id}
                      type="button"
                      onClick={() => openRecord(record.id)}
                      className="w-full rounded-[24px] border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-teal-300"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900" dangerouslySetInnerHTML={{ __html: highlightText(record.diagnosis, searchQuery) }} />
                          <div className="text-xs text-slate-500">{patient?.fullName || ''} · {formatDate(record.date)}</div>
                        </div>
                        <div className="ml-auto text-slate-400">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
          {results.treatments.length > 0 && (
            <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-3 text-sm font-semibold text-slate-900">
                <span>Treatments</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">{results.treatments.length}</span>
              </div>
              <div className="space-y-3">
                {results.treatments.map((record) => {
                  const patient = patients.find((item) => item.id === record.patientId);
                  return (
                    <button
                      key={record.id}
                      type="button"
                      onClick={() => openRecord(record.id)}
                      className="w-full rounded-[24px] border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-teal-300"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900">{record.reason}</div>
                          <div className="text-xs text-slate-500" dangerouslySetInnerHTML={{ __html: highlightText(record.treatment.slice(0, 70), searchQuery) + '…' }} />
                          <div className="text-xs text-slate-500">{patient?.fullName || ''}</div>
                        </div>
                        <div className="ml-auto text-slate-400">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
