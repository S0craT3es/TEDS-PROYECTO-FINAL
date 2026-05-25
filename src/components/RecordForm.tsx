'use client';

import { useEffect, useMemo, useState, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { RecordEntry } from '@/types';

const initialValues = {
  date: new Date().toISOString().split('T')[0],
  reason: '',
  diagnosis: '',
  treatment: '',
  materials: '',
  notes: '',
};

export default function RecordForm() {
  const patients = useAppStore((state) => state.patients);
  const records = useAppStore((state) => state.records);
  const currentPatientId = useAppStore((state) => state.currentPatientId);
  const editingRecordId = useAppStore((state) => state.editingRecordId);
  const saveRecord = useAppStore((state) => state.saveRecord);
  const navigate = useAppStore((state) => state.navigate);

  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // ESTADO LOCAL PARA CONTROLAR LAS FOTOS CARGADAS (BASE64)
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editingRecord = useMemo(() => records.find((record) => record.id === editingRecordId) ?? null, [records, editingRecordId]);
  const patient = useMemo(() => patients.find((item) => item.id === currentPatientId) ?? null, [patients, currentPatientId]);

  useEffect(() => {
    if (editingRecord) {
      setValues({
        date: editingRecord.date,
        reason: editingRecord.reason,
        diagnosis: editingRecord.diagnosis,
        treatment: editingRecord.treatment,
        materials: editingRecord.materials || '',
        notes: editingRecord.notes || '',
      });
      // Si el registro ya tenía imágenes guardadas, las carga al editar
      setUploadedImages(editingRecord.images || []);
    } else {
      setValues(initialValues);
      setUploadedImages([]);
    }
    setErrors({});
  }, [editingRecord]);

  const handleChange = (field: keyof typeof initialValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  // PROCESADOR DE IMÁGENES A BASE64
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      // Validar que sea una imagen
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setUploadedImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (indexToRemove: number) => {
    setUploadedImages((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!values.date) newErrors.date = 'Date is required';
    if (!values.reason.trim()) newErrors.reason = 'Reason for visit is required';
    if (!values.diagnosis.trim()) newErrors.diagnosis = 'Diagnosis is required';
    if (!values.treatment.trim()) newErrors.treatment = 'Treatment description is required';
    if (!currentPatientId) {
      newErrors.reason = 'Select a patient before saving';
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    await saveRecord({
      id: editingRecord?.id,
      patientId: currentPatientId ?? '',
      date: values.date,
      reason: values.reason.trim(),
      diagnosis: values.diagnosis.trim(),
      treatment: values.treatment.trim(),
      materials: values.materials.trim(),
      notes: values.notes.trim(),
      images: uploadedImages, // <-- PASAMOS LAS IMÁGENES AL STORE PARA SU PERSISTENCIA
    });
    navigate('patient-profile');
  };

  return (
    <div className="space-y-6">
      <button type="button" onClick={() => navigate('patient-profile')} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Patient
      </button>
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900">{editingRecord ? 'Edit Clinical Record' : 'New Clinical Record'}</h1>
          <p className="mt-2 text-sm text-slate-500">{patient ? `For: ${patient.fullName}` : 'Select a patient before creating a record.'}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6">
            <div>
              <div className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Visit Information</div>
              <div className="grid gap-5 xl:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Date *</label>
                  <input
                    value={values.date}
                    onChange={(event) => handleChange('date', event.target.value)}
                    type="date"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                  {errors.date ? <p className="text-xs text-red-500">{errors.date}</p> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Reason for Visit *</label>
                  <input
                    value={values.reason}
                    onChange={(event) => handleChange('reason', event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                  {errors.reason ? <p className="text-xs text-red-500">{errors.reason}</p> : null}
                </div>
                <div className="xl:col-span-3 space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Diagnosis *</label>
                  <input
                    value={values.diagnosis}
                    onChange={(event) => handleChange('diagnosis', event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                  {errors.diagnosis ? <p className="text-xs text-red-500">{errors.diagnosis}</p> : null}
                </div>
              </div>
            </div>
            <div>
              <div className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Treatment Details</div>
              <div className="grid gap-5 xl:grid-cols-3">
                <div className="xl:col-span-3 space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Treatment Performed *</label>
                  <textarea
                    value={values.treatment}
                    onChange={(event) => handleChange('treatment', event.target.value)}
                    rows={3}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                  {errors.treatment ? <p className="text-xs text-red-500">{errors.treatment}</p> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Materials Used</label>
                  <input
                    value={values.materials}
                    onChange={(event) => handleChange('materials', event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                </div>
                <div className="xl:col-span-3 space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Clinical Notes</label>
                  <textarea
                    value={values.notes}
                    onChange={(event) => handleChange('notes', event.target.value)}
                    rows={4}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                </div>
              </div>
            </div>

            {/* ZONA DE CARGA INTERACTIVA */}
            <div className="space-y-4">
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Attachments</div>
              
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                multiple
                accept="image/*"
                className="hidden" 
              />

              <div 
                onClick={() => fileInputRef.current?.click()}
                className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 cursor-pointer hover:bg-slate-100 transition"
              >
                <div className="mb-2 flex items-center justify-center gap-2 text-teal-700 font-semibold">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  Click to upload X-rays or dental diagrams
                </div>
                <div className="text-xs text-slate-400">PNG or JPG images</div>
              </div>

              {/* VISTA PREVIA DE LAS IMÁGENES CARGADAS */}
              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 pt-2">
                  {uploadedImages.map((imgBase64, index) => (
                    <div key={index} className="group relative aspect-square rounded-xl border border-slate-200 bg-slate-100 overflow-hidden shadow-sm">
                      <img 
                        src={imgBase64} 
                        alt={`Attachment preview ${index + 1}`} 
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 rounded-lg bg-red-600 p-1.5 text-white shadow-md transition opacity-0 group-hover:opacity-100"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => navigate('patient-profile')}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              {editingRecord ? 'Update Record' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}