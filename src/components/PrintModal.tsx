'use client';

import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/lib/utils';

export default function PrintModal() {
  const printPatientId = useAppStore((state) => state.printPatientId);
  const patients = useAppStore((state) => state.patients);
  const records = useAppStore((state) => state.records);
  const closePrintModal = useAppStore((state) => state.closePrintModal);

  const patient = patients.find((item) => item.id === printPatientId);
  const patientRecords = useMemo(
    () => records.filter((record) => record.patientId === printPatientId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [records, printPatientId]
  );

  if (!printPatientId || !patient) return null;

  const handlePrint = () => {
    const content = document.getElementById('dentfile-print-content');
    if (!content) return;
    const printWindow = window.open('', '_blank', 'width=900,height=800');
    if (!printWindow) return;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Print ${patient.fullName}</title><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"><style>body{font-family:'DM Sans',sans-serif;color:#1E2F3C;margin:0;padding:24px;}h1,h2,h3,h4,h5,h6{margin:0;}p{margin:0;} .section{margin-bottom:24px;} .record{border:1px solid #E2E8EC;border-radius:16px;padding:16px;margin-bottom:16px;} </style></head><body>${content.innerHTML}</body></html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm px-4">
      <div className="w-full max-w-5xl rounded-[28px] bg-white p-6 shadow-2xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4 mb-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Print Preview</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={closePrintModal}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="rounded-2xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Print / Save PDF
            </button>
          </div>
        </div>
        <div id="dentfile-print-content" className="overflow-y-auto max-h-[70vh] pr-2">
          <div className="mb-8 border-b border-slate-200 pb-6">
            <div className="flex items-start justify-between gap-6">
              <div>
                <h1 className="text-2xl font-semibold text-teal-700">DentFile</h1>
                <p className="text-sm text-slate-500">Clinical Records System</p>
              </div>
              <div className="text-right text-sm text-slate-500">
                <p>Dr. Sarah Smith · DDS</p>
                <p>DentFile Dental Clinic</p>
                <p>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>
          </div>
          <div className="mb-8">
            <div className="text-xl font-semibold text-slate-900 mb-3">{patient.fullName}</div>
            <div className="grid grid-cols-2 gap-4 text-sm text-slate-500">
              <div>ID: {patient.id.toUpperCase()}</div>
              <div>Age: {patient.age}</div>
              <div>Gender: {patient.gender}</div>
              <div>Blood: {patient.bloodType || 'Unknown'}</div>
              <div>Phone: {patient.phone || '—'}</div>
            </div>
            {patient.allergies ? (
              <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                <strong>Allergies:</strong> {patient.allergies}
              </div>
            ) : null}
            {patient.medicalHistory ? (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <strong>Medical History:</strong> {patient.medicalHistory}
              </div>
            ) : null}
          </div>
          <div>
            <div className="text-lg font-semibold text-slate-900 mb-4">Clinical Records ({patientRecords.length})</div>
            {patientRecords.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-sm text-slate-500">No records for this patient.</div>
            ) : (
              patientRecords.map((record) => (
                <div key={record.id} className="record">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <div className="text-sm font-semibold text-slate-900">{record.diagnosis}</div>
                    <div className="text-sm text-slate-500">{formatDate(record.date)}</div>
                  </div>
                  <div className="space-y-2 text-sm text-slate-700">
                    <p>
                      <strong>Reason:</strong> {record.reason}
                    </p>
                    <p>
                      <strong>Treatment:</strong> {record.treatment}
                    </p>
                    {record.materials ? (
                      <p>
                        <strong>Materials:</strong> {record.materials}
                      </p>
                    ) : null}
                    {record.notes ? <p className="italic">{record.notes}</p> : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
