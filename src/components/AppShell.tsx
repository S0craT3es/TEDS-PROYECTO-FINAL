'use client';

import { useAppStore } from '@/store/useAppStore';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import LoginPage from '@/components/LoginPage';
import PatientTable from '@/components/PatientTable';
import SearchResults from '@/components/SearchResults';
import PatientForm from '@/components/PatientForm';
import PatientProfile from '@/components/PatientProfile';
import RecordForm from '@/components/RecordForm';
import RecordDetail from '@/components/RecordDetail';
import AllRecordsPage from '@/components/AllRecordsPage';
import AnalyticsPage from '@/components/AnalyticsPage';
import SettingsPage from '@/components/SettingsPage';
import ConfirmModal from '@/components/ConfirmModal';
import Toast from '@/components/Toast';
import PrintModal from '@/components/PrintModal';

/**
 * FIX: Removed redundant useEffect that called init().
 * 
 * StoreInitializer (in root layout) already calls init() via useLayoutEffect,
 * which runs before the browser paints. This is the only initialization needed.
 * 
 * Before: AppShell AND StoreInitializer both called init(), causing double-runs
 * in Strict Mode and corrupting demo data seeding.
 */

export default function AppShell() {
  const currentPage = useAppStore((state) => state.currentPage);
  const isLoading = useAppStore((state) => state.isLoading);

  if (isLoading) {
    return <div className="min-h-screen bg-slate-50" />;
  }

  if (currentPage === 'login') {
    return <LoginPage />;
  }

  return (
    <div className="flex min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6 md:p-8 scrollbar-thin">
          {currentPage === 'patients' && <PatientTable />}
          {currentPage === 'search' && <SearchResults />}
          {currentPage === 'new-patient' && <PatientForm />}
          {currentPage === 'patient-profile' && <PatientProfile />}
          {currentPage === 'new-record' && <RecordForm />}
          {currentPage === 'record-detail' && <RecordDetail />}
          {currentPage === 'records' && <AllRecordsPage />}
          {currentPage === 'analytics' && <AnalyticsPage />}
          {currentPage === 'settings' && <SettingsPage />}
        </main>
      </div>
      <ConfirmModal />
      <Toast />
      <PrintModal />
    </div>
  );
}
