'use client';

import { useAppStore } from '@/store/useAppStore';

export default function Topbar() {
  const currentPage = useAppStore((state) => state.currentPage);
  const searchQuery = useAppStore((state) => state.searchQuery);
  const setSearchQuery = useAppStore((state) => state.setSearchQuery);

  const titles: Record<string, string> = {
    patients: 'Patients',
    records: 'Clinical Records',
    analytics: 'Analytics',
    settings: 'Settings',
    'new-patient': 'New Patient',
    'patient-profile': 'Patient Profile',
    'new-record': 'New Record',
    'record-detail': 'Record Detail',
    search: 'Search Results',
  };

  return (
    <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-6 flex items-center gap-4">
      <h1 className="text-lg font-semibold text-slate-900 flex-1">{titles[currentPage] || 'DentFile'}</h1>
      <div className="relative w-full max-w-xl">
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
        </span>
        <input
          aria-label="Global search"
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search patients, diagnoses, treatments…"
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-12 pr-4 text-sm text-slate-900 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-200"
        />
      </div>
    </header>
  );
}
