'use client';

import { useMemo } from 'react';

import { useAppStore } from '@/store/useAppStore';

const navItems = [
  {
    id: 'patients',
    label: 'Patients',
    icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 14v-2a4 4 0 0 0-3-3.87',
  },
  {
    id: 'records',
    label: 'Records',
    icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2 14 8 20 8 M16 13 8 13 M16 17 8 17 M10 9 9 9 8 9',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: 'M18 20V10 M12 20V4 M6 20V14',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'M12 12a3 3 0 1 0-3-3 3 3 0 0 0 3 3Zm7.07-7.07a10 10 0 0 1 1.44 14.14M4.93 4.93a10 10 0 0 0-1.44 14.14',
  },
] as const;

export default function Sidebar() {
  const currentPage = useAppStore((state) => state.currentPage);
  const navigate = useAppStore((state) => state.navigate);

  const logout = useAppStore((state) => state.logout);

  const currentUser = useAppStore(
    (state) => state.currentUser
  );

  const clinicProfile = useAppStore(
    (state) => state.clinicProfile
  );

  /*
    ======================================================
    USER DISPLAY DATA
    ======================================================
  */

  const displayName = useMemo(() => {
    if (!currentUser) return 'Unknown User';

    return currentUser.fullName;
  }, [currentUser]);

  const displayRole = useMemo(() => {
    if (!currentUser) return 'Dentist';

    if (currentUser.role === 'admin') {
      return 'Administrator';
    }

    return (
      clinicProfile.specialty ||
      'General Dentistry'
    );
  }, [currentUser, clinicProfile.specialty]);

  /*
    ======================================================
    INITIALS
    ======================================================
  */

  const initials = useMemo(() => {
    if (!displayName) return 'DF';

    return displayName
      .replace(/^dr\.?\s+/i, '')
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }, [displayName]);

  /*
    ======================================================
    PROTECTION
    ======================================================

    Evita render roto si no existe sesión.
  */

  if (!currentUser) return null;

  return (
    <nav className="w-[220px] shrink-0 bg-white border-r border-slate-200 flex flex-col h-screen overflow-hidden">
      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
        <div className="h-10 w-10 rounded-2xl bg-teal-600 flex items-center justify-center text-white">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
        </div>

        <div>
          <div className="text-sm font-semibold text-slate-900">
            DentFile
          </div>

          <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400">
            Clinical
          </div>
        </div>
      </div>

      {/* =====================================================
          NAVIGATION
      ====================================================== */}

      <div className="flex-1 px-2 py-3 overflow-y-auto">
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400 px-3 mb-2">
          Main
        </div>

        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              currentPage === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 rounded-2xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-teal-50 text-teal-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4 shrink-0"
                >
                  <path d={item.icon} />
                </svg>

                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================
          USER CARD
      ====================================================== */}

      <div className="border-t border-slate-100 p-4">
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
          <div className="flex items-center gap-2.5 overflow-hidden">
            {/* AVATAR */}

            <div className="h-9 w-9 shrink-0 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-semibold uppercase">
              {initials}
            </div>

            {/* USER INFO */}

            <div className="overflow-hidden min-w-0">
              <div
                className="text-xs font-semibold text-slate-900 truncate"
                title={displayName}
              >
                {displayName}
              </div>

              <div className="text-[10px] text-slate-400 truncate">
                {displayRole}
              </div>
            </div>
          </div>

          {/* LOGOUT */}

          <button
            type="button"
            onClick={logout}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition"
            title="Sign out"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />

              <polyline points="16 17 21 12 16 7" />

              <line
                x1="21"
                y1="12"
                x2="9"
                y2="12"
              />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
}