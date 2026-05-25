'use client';

import { useAppStore } from '@/store/useAppStore';

export default function SettingsPage() {
  const clinicProfile = useAppStore((state) => state.clinicProfile);
  const currentUser = useAppStore((state) => state.currentUser);
  const exportJson = useAppStore((state) => state.exportJson);
  const exportCsv = useAppStore((state) => state.exportCsv);
  const resetToSeedData = useAppStore((state) => state.resetToSeedData);
  const deleteOtherProfiles = useAppStore((state) => state.deleteOtherProfiles);

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Clinic Settings</h1>
          <p className="mt-2 text-sm text-slate-500">Manage exports, sample data, and clinic profile settings.</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Data export</h2>
            <p className="mt-2 text-sm text-slate-500">Download your patient and record data for offline backup.</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <button onClick={() => exportJson()} className="rounded-2xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700">
                Export JSON
              </button>
              <button onClick={() => exportCsv('patients')} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
                Export Patients CSV
              </button>
              <button onClick={() => exportCsv('records')} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
                Export Records CSV
              </button>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Demo data</h2>
                <p className="mt-2 text-sm text-slate-500">Restore the seeded application sample data.</p>
              </div>
              <button onClick={() => resetToSeedData()} className="rounded-2xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600">
                Reset Data
              </button>
            </div>
          </div>

          {currentUser?.role === 'admin' ? (
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Admin cleanup</h2>
                  <p className="mt-2 text-sm text-slate-500">Delete all non-admin demo profiles and their data.</p>
                </div>
                <button
                  onClick={() => {
                    if (
                      confirm(
                        'Delete all non-admin user profiles and their associated demo data? This cannot be undone.'
                      )
                    ) {
                      deleteOtherProfiles();
                    }
                  }}
                  className="rounded-2xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
                >
                  Delete Other Profiles
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Clinic profile</h2>
          <div className="mt-5 space-y-4 text-sm text-slate-600">
            <div>
              <p className="font-semibold text-slate-700">Clinic</p>
              <p>{clinicProfile.clinicName}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-700">Provider</p>
              <p>{clinicProfile.doctorName}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-700">Specialty</p>
              <p>{clinicProfile.specialty}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-700">License</p>
              <p>{clinicProfile.licenseNumber}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-700">Address</p>
              <p>{clinicProfile.address}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-700">Phone</p>
              <p>{clinicProfile.phone}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
