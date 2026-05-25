'use client';

import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { formatDate, getAvatarClass, getInitials, getLastRecord, getRecentPatients } from '@/lib/utils';

export default function PatientTable() {
  const patients = useAppStore((state) => state.patients);
  const records = useAppStore((state) => state.records);
  const filter = useAppStore((state) => state.patientFilter);
  const setPatientFilter = useAppStore((state) => state.setPatientFilter);
  const openPatient = useAppStore((state) => state.openPatient);
  const editPatient = useAppStore((state) => state.editPatient);
  const openDeleteModal = useAppStore((state) => state.openDeleteModal);
  const openNewPatient = useAppStore((state) => state.openNewPatient);

  const recentPatients = useMemo(() => getRecentPatients(patients), [patients]);
  const latestRecord = useMemo(
    () => [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0],
    [records]
  );
  const filteredPatients = useMemo(() => {
    if (filter === 'recent') return [...patients].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
    if (filter === 'male') return patients.filter((patient) => patient.gender === 'Male');
    if (filter === 'female') return patients.filter((patient) => patient.gender === 'Female');
    return patients;
  }, [filter, patients]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Total Patients</div>
          <div className="mt-3 text-3xl font-semibold text-slate-900">{patients.length}</div>
          <div className="mt-2 text-sm text-slate-500">Registered</div>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Records</div>
          <div className="mt-3 text-3xl font-semibold text-slate-900">{records.length}</div>
          <div className="mt-2 text-sm text-slate-500">Clinical entries</div>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400">This Month</div>
          <div className="mt-3 text-3xl font-semibold text-slate-900">{recentPatients.length}</div>
          <div className="mt-2 text-sm text-slate-500">New patients</div>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Recent Visit</div>
          <div className="mt-3 text-3xl font-semibold text-slate-900">{latestRecord ? formatDate(latestRecord.date) : '—'}</div>
          <div className="mt-2 text-sm text-slate-500">Latest activity</div>
        </div>
      </div>
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <div className="text-lg font-semibold text-slate-900">All Patients</div>
          </div>
          <button
            type="button"
            onClick={openNewPatient}
            className="inline-flex items-center gap-2 rounded-2xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            <span className="h-4 w-4">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-4 w-4">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </span>
            New Patient
          </button>
        </div>
        <div className="mb-5 flex flex-wrap gap-2">
          {(['all', 'recent', 'male', 'female'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setPatientFilter(type)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                filter === type ? 'bg-teal-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {type === 'all' ? 'All' : type === 'recent' ? 'Recent' : type === 'male' ? 'Male' : 'Female'}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-[0.12em] text-[11px]">
                {['Patient', 'ID', 'Age', 'Gender', 'Phone', 'Blood Type', 'Last Record', ''].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-left font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10">
                    <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-10 text-center text-slate-500">
                      <div className="mb-3 text-lg font-semibold text-slate-900">No patients yet</div>
                      <p>Add your first patient to get started with DentFile.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPatients.map((patient) => {
                  const lastRecord = getLastRecord(patients, records, patient.id);
                  const initials = getInitials(patient.fullName);
                  const avatarClass = getAvatarClass(patient.fullName);
                  return (
                    <tr
                      key={patient.id}
                      className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                      onClick={() => openPatient(patient.id)}
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-4">
                          <div className={`flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-semibold ${avatarClass}`}>
                            {initials}
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">{patient.fullName}</div>
                            <div className="text-xs text-slate-400">{patient.phone || 'No phone'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-400 font-mono text-xs uppercase">{patient.id}</td>
                      <td className="px-4 py-4">{patient.age}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          patient.gender === 'Male' ? 'bg-sky-100 text-sky-700' : patient.gender === 'Female' ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {patient.gender}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-500">{patient.phone || '—'}</td>
                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">{patient.bloodType || '—'}</span>
                      </td>
                      <td className="px-4 py-4 text-slate-500 text-sm">{lastRecord ? formatDate(lastRecord.date) : 'No records'}</td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2 justify-end" onClick={(event) => event.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => editPatient(patient.id)}
                            className="rounded-2xl bg-slate-50 p-2 text-slate-600 transition hover:bg-slate-100"
                            aria-label={`Edit ${patient.fullName}`}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteModal('patient', patient.id)}
                            className="rounded-2xl bg-slate-50 p-2 text-red-500 transition hover:bg-slate-100"
                            aria-label={`Delete ${patient.fullName}`}
                          >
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
