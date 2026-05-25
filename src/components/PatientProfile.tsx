'use client';

import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/lib/utils';

// Listas oficiales de dientes usando la numeración internacional (FDI)
const upperTeeth = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const lowerTeeth = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

export default function PatientProfile() {
  const patients = useAppStore((state) => state.patients);
  const records = useAppStore((state) => state.records);
  const currentPatientId = useAppStore((state) => state.currentPatientId);
  const profileTab = useAppStore((state) => state.profileTab);
  const setProfileTab = useAppStore((state) => state.setProfileTab);
  const editPatient = useAppStore((state) => state.editPatient);
  const editRecord = useAppStore((state) => state.editRecord);
  const openNewRecord = useAppStore((state) => state.openNewRecord);
  const openNewPatient = useAppStore((state) => state.openNewPatient);
  const openRecord = useAppStore((state) => state.openRecord);
  const saveNote = useAppStore((state) => state.saveNote);
  const resetOdontogram = useAppStore((state) => state.resetOdontogram);

  // NUEVAS VARIABLES DEL STORE PARA EL ODONTOGRAMA INTERACTIVO
  const odontogram = useAppStore((state) => state.odontogram);
  const selectedCondition = useAppStore((state) => state.selectedCondition);
  const setSelectedCondition = useAppStore((state) => state.setSelectedCondition);
  const toggleToothState = useAppStore((state) => state.toggleToothState);

  const patient = useMemo(() => patients.find((item) => item.id === currentPatientId) ?? null, [patients, currentPatientId]);
  const patientRecords = useMemo(
    () => records.filter((record) => record.patientId === currentPatientId),
    [records, currentPatientId]
  );

  // Función interna para calcular de qué color pintar cada diente según el store
  const getToothColor = (toothNumber: number) => {
    if (!currentPatientId) return '';
    const key = `dentfile_tooth_${currentPatientId}_${toothNumber}`;
    const condition = odontogram[key];

    switch (condition) {
      case 'caries': return 'bg-red-500 text-white border-red-600';
      case 'restoration': return 'bg-blue-500 text-white border-blue-600';
      case 'missing': return 'bg-slate-300 text-slate-500 border-slate-400 opacity-50';
      default: return 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50';
    }
  };

  if (!patient) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
        <div className="text-lg font-semibold text-slate-900">No patient selected</div>
        <p className="mt-2">Choose a patient from the list to view their profile.</p>
        <button type="button" onClick={openNewPatient} className="mt-6 rounded-2xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700">
          Add a Patient
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">{patient.fullName}</h1>
            <p className="mt-2 text-sm text-slate-500">Patient profile and clinical information</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => editPatient(patient.id)} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
              Edit Patient
            </button>
            <button type="button" onClick={() => editRecord(patientRecords[0]?.id || '')} disabled={patientRecords.length === 0} className="rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300">
              Edit Last Record
            </button>
            <button type="button" onClick={openNewRecord} className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
              New Record
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-teal-600 text-3xl font-semibold text-white">
                {patient.fullName
                  .split(' ')
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500">Patient ID</p>
                <p className="text-lg font-semibold text-slate-900">{patient.id}</p>
              </div>
            </div>
            <div className="grid gap-4 text-sm text-slate-600">
              <div>
                <p className="font-semibold text-slate-700">Age</p>
                <p>{patient.age}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-700">Gender</p>
                <p>{patient.gender}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-700">Phone</p>
                <p>{patient.phone || 'Not provided'}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-700">Blood Type</p>
                <p>{patient.bloodType || 'Not provided'}</p>
              </div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-800">Medical History</p>
              <p className="mt-2 text-sm text-slate-600">{patient.medicalHistory || 'No medical history specified.'}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-800">Allergies</p>
              <p className="mt-2 text-sm text-slate-600">{patient.allergies || 'No allergies recorded.'}</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap gap-3">
              {['records', 'odontogram', 'notes'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setProfileTab(tab as 'records' | 'odontogram' | 'notes')}
                  className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${profileTab === tab ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  {tab === 'records' ? 'Records' : tab === 'odontogram' ? 'Odontogram' : 'Notes'}
                </button>
              ))}
            </div>
          </div>

          {profileTab === 'records' ? (
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Clinical Records</h2>
                  <p className="mt-1 text-sm text-slate-500">{patientRecords.length} {patientRecords.length === 1 ? 'record' : 'records'} for this patient</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (patientRecords.length > 0) {
                      editRecord(patientRecords[0].id);
                    } else {
                      openNewRecord();
                    }
                  }}
                  className="rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                  Open latest
                </button>
              </div>
              {patientRecords.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center text-slate-500">
                  <p>No clinical records yet.</p>
                  <button type="button" onClick={openNewRecord} className="mt-4 rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700">
                    Create first record
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {patientRecords
                    .slice()
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((record) => (
                      <button
                        key={record.id}
                        type="button"
                        onClick={() => openRecord(record.id)}
                        className="w-full rounded-[24px] border border-slate-200 bg-slate-50 p-5 text-left transition hover:border-teal-300"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <h3 className="text-base font-semibold text-slate-900">{record.diagnosis}</h3>
                            <p className="mt-1 text-sm text-slate-500">{formatDate(record.date)} · {record.reason}</p>
                          </div>
                          <span className="rounded-2xl bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Details</span>
                        </div>
                      </button>
                    ))}
                </div>
              )}
            </div>
          ) : profileTab === 'odontogram' ? (
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Odontogram</h2>
                  <p className="mt-1 text-sm text-slate-500">Track tooth condition and dental charts.</p>
                </div>
                <button
                  type="button"
                  onClick={() => resetOdontogram(patient.id)}
                  className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                >
                  Reset chart
                </button>
              </div>

              {/* BARRA DE HERRAMIENTAS - SELECCIÓN DE CONDICIÓN */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCondition('caries')}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-semibold border transition ${selectedCondition === 'caries' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'}`}
                >
                  🔴 Caries
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCondition('restoration')}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-semibold border transition ${selectedCondition === 'restoration' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'}`}
                >
                  🔵 Restoration
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCondition('missing')}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-semibold border transition ${selectedCondition === 'missing' ? 'bg-slate-100 border-slate-200 text-slate-700' : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'}`}
                >
                  ⚫ Missing
                </button>
              </div>

              {/* MAPEO DE LAS ARCADAS DE DIENTES */}
              <div className="space-y-6 py-4 overflow-x-auto">
                {/* Arcada Superior */}
                <div className="flex justify-center gap-1.5 min-w-[640px]">
                  {upperTeeth.map((tooth) => (
                    <button
                      key={tooth}
                      type="button"
                      onClick={() => toggleToothState(patient.id, tooth)}
                      className={`w-10 h-14 border-2 rounded-xl flex flex-col items-center justify-between py-1.5 text-xs font-bold transition shadow-sm ${getToothColor(tooth)}`}
                    >
                      <span className="text-[10px] opacity-40">↑</span>
                      {tooth}
                    </button>
                  ))}
                </div>

                {/* Arcada Inferior */}
                <div className="flex justify-center gap-1.5 min-w-[640px]">
                  {lowerTeeth.map((tooth) => (
                    <button
                      key={tooth}
                      type="button"
                      onClick={() => toggleToothState(patient.id, tooth)}
                      className={`w-10 h-14 border-2 rounded-xl flex flex-col items-center justify-between py-1.5 text-xs font-bold transition shadow-sm ${getToothColor(tooth)}`}
                    >
                      {tooth}
                      <span className="text-[10px] opacity-40">↓</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 text-xs text-slate-400">
                📌 <strong>Quick Guide:</strong> Select a condition marker above, then click on any specific tooth number to mark it. Click the same tooth again to clear it.
              </div>
            </div>
          ) : (
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Patient Notes</h2>
                  <p className="mt-1 text-sm text-slate-500">Add or update clinical notes for this patient.</p>
                </div>
              </div>
              <textarea
                defaultValue={patient.allergies}
                onBlur={(event) => saveNote(patient.id, event.target.value)}
                rows={8}
                className="mt-6 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-700 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                placeholder="Enter notes or observations..."
              />
              <p className="mt-3 text-xs text-slate-400">Notes saved on blur.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}