'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { Patient } from '@/types';

const initialValues = {
  fullName: '',
  age: '',
  gender: '',
  phone: '',
  bloodType: '',
  allergies: '',
  medicalHistory: '',
};

export default function PatientForm() {
  const patients = useAppStore((state) => state.patients);
  const editingPatientId = useAppStore((state) => state.editingPatientId);
  const savePatient = useAppStore((state) => state.savePatient);
  const navigate = useAppStore((state) => state.navigate);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const editingPatient = useMemo(() => patients.find((patient) => patient.id === editingPatientId) ?? null, [patients, editingPatientId]);

  useEffect(() => {
    if (editingPatient) {
      setValues({
        fullName: editingPatient.fullName,
        age: String(editingPatient.age),
        gender: editingPatient.gender,
        phone: editingPatient.phone || '',
        bloodType: editingPatient.bloodType || '',
        allergies: editingPatient.allergies || '',
        medicalHistory: editingPatient.medicalHistory || '',
      });
    } else {
      setValues(initialValues);
    }
    setErrors({});
  }, [editingPatient]);

  const handleChange = (field: keyof typeof initialValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!values.fullName.trim()) newErrors.fullName = 'Full name is required';
    const ageNum = Number(values.age);
    if (!values.age || Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) newErrors.age = 'Please enter a valid age (0–120)';
    if (!values.gender) newErrors.gender = 'Please select a gender';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    await savePatient({
      id: editingPatient?.id,
      createdAt: editingPatient?.createdAt,
      fullName: values.fullName.trim(),
      age: ageNum,
      gender: values.gender,
      phone: values.phone.trim(),
      bloodType: values.bloodType,
      allergies: values.allergies.trim(),
      medicalHistory: values.medicalHistory.trim(),
    });
    navigate('patients');
  };

  return (
    <div className="space-y-6">
      <button type="button" onClick={() => navigate('patients')} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Patients
      </button>
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900">{editingPatient ? 'Edit Patient' : 'New Patient'}</h1>
          <p className="mt-2 text-sm text-slate-500">Enter patient's personal and medical information</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6">
            <div>
              <div className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Personal Information</div>
              <div className="grid gap-5 xl:grid-cols-2">
                <div className="space-y-2 xl:col-span-2">
                  <label className="text-sm font-semibold text-slate-600">Full Name *</label>
                  <input
                    value={values.fullName}
                    onChange={(event) => handleChange('fullName', event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                  {errors.fullName ? <p className="text-xs text-red-500">{errors.fullName}</p> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Age *</label>
                  <input
                    value={values.age}
                    onChange={(event) => handleChange('age', event.target.value)}
                    type="number"
                    min="0"
                    max="120"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                  {errors.age ? <p className="text-xs text-red-500">{errors.age}</p> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Gender *</label>
                  <select
                    value={values.gender}
                    onChange={(event) => handleChange('gender', event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                  {errors.gender ? <p className="text-xs text-red-500">{errors.gender}</p> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Phone Number</label>
                  <input
                    value={values.phone}
                    onChange={(event) => handleChange('phone', event.target.value)}
                    type="tel"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                </div>
              </div>
            </div>
            <div>
              <div className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Medical Information</div>
              <div className="grid gap-5 xl:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Blood Type</label>
                  <select
                    value={values.bloodType}
                    onChange={(event) => handleChange('bloodType', event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  >
                    <option value="">Unknown</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Allergies</label>
                  <input
                    value={values.allergies}
                    onChange={(event) => handleChange('allergies', event.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                </div>
                <div className="xl:col-span-2 space-y-2">
                  <label className="text-sm font-semibold text-slate-600">Medical History</label>
                  <textarea
                    value={values.medicalHistory}
                    onChange={(event) => handleChange('medicalHistory', event.target.value)}
                    rows={4}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => navigate('patients')}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              {editingPatient ? 'Update Patient' : 'Save Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
