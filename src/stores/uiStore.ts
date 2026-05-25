'use client';

import { useLayoutEffect, useRef } from 'react';
import { create } from 'zustand';
import { downloadCsv, downloadJson } from '@/lib/utils';
import { storage, seedDemoDataIfNeeded } from '@/lib/persistence';
import type {
  ActivityEntry,
  AuthErrorCode,
  AuthResult,
  ClinicProfile,
  DeleteModal,
  NavPage,
  Patient,
  PatientFilter,
  ProfileTab,
  RecordEntry,
  Role,
  ToothCondition,
  User,
} from '@/types';

export type ActivityAction =
  | 'login'
  | 'patient_added'
  | 'patient_updated'
  | 'patient_deleted'
  | 'record_added'
  | 'record_updated'
  | 'record_deleted';

export type AppState = {
  currentUser: User | null;
  currentPage: NavPage;
  isLoading: boolean;
  patients: Patient[];
  records: RecordEntry[];
  activityLog: ActivityEntry[];
  odontogram: Record<string, ToothCondition>;
  clinicProfile: ClinicProfile;
  searchQuery: string;
  patientFilter: PatientFilter;
  currentPatientId: string | null;
  currentRecordId: string | null;
  printPatientId: string | null;
  editingPatientId: string | null;
  editingRecordId: string | null;
  profileTab: ProfileTab;
  selectedCondition: ToothCondition;
  deleteModal: DeleteModal;
  toastMessage: string | null;

  init: () => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  navigate: (page: NavPage) => void;
  openPatient: (id: string) => void;
  setToast: (message: string) => void;
  openRecord: (id: string) => void;
  openNewPatient: () => void;
  openNewRecord: () => void;
  editPatient: (id: string) => void;
  editRecord: (id: string) => void;
  openDeleteModal: (type: 'patient' | 'record', id: string) => void;
  closeDeleteModal: () => void;
  confirmDelete: () => Promise<void>;
  openPrintModal: (patientId: string) => void;
  closePrintModal: () => void;
  clearToast: () => void;
  setSearchQuery: (query: string) => void;
  setPatientFilter: (filter: PatientFilter) => void;
  setProfileTab: (tab: ProfileTab) => void;
  setSelectedCondition: (condition: ToothCondition) => void;
  toggleToothState: (patientId: string, toothNumber: number) => Promise<void>;
  saveNote: (patientId: string, note: string) => Promise<void>;
  resetOdontogram: (patientId: string) => Promise<void>;
  exportJson: () => void;
  exportCsv: (type: 'patients' | 'records') => void;
  resetToSeedData: () => Promise<void>;
  deleteOtherProfiles: () => Promise<void>;
  savePatient: (
    payload: Omit<Patient, 'ownerId' | 'id' | 'createdAt'> & {
      id?: string;
      createdAt?: string;
    }
  ) => Promise<void>;
  deletePatient: (id: string) => Promise<void>;
  saveRecord: (
    payload: Omit<RecordEntry, 'ownerId' | 'id'> & { id?: string }
  ) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  logActivity: (action: ActivityAction, detail: string) => Promise<void>;
};

const generateId = () => crypto.randomUUID();

const ADMIN_EMAIL = 'dr.estrada@dentfile.com';
const ADMIN_PASSWORD = 'password123';
const ADMIN_ID = 'admin-demo-user';

const demoAdmin: User = {
  id: ADMIN_ID,
  fullName: 'Dr. Steven Estrada',
  email: ADMIN_EMAIL,
  password: ADMIN_PASSWORD,
  role: 'admin',
  isActive: true,
};

const defaultClinicProfile: ClinicProfile = {
  clinicName: 'DentFile Dental Clinic',
  doctorName: 'Dr. Steven Estrada',
  specialty: 'General Dentistry',
  licenseNumber: 'DDS-2024-00134',
  address: '123 Medical Dr',
  phone: '+1 555 0000',
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function authFailure(code: AuthErrorCode): AuthResult {
  return {
    success: false,
    code,
    message:
      code === 'SERVER_ERROR'
        ? 'Unable to sign in at the moment. Please try again later.'
        : 'Invalid email or password. Please try again.',
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  currentPage: 'login',
  isLoading: true,
  patients: [],
  records: [],
  activityLog: [],
  odontogram: {},
  clinicProfile: defaultClinicProfile,
  searchQuery: '',
  patientFilter: 'all',
  currentPatientId: null,
  currentRecordId: null,
  printPatientId: null,
  editingPatientId: null,
  editingRecordId: null,
  profileTab: 'records',
  selectedCondition: 'caries',
  deleteModal: null,
  toastMessage: null,

  init: async () => {
    const session = await storage.getSession();

    if (!session) {
      set({
        isLoading: false,
        currentPage: 'login',
        currentUser: null,
      });
      return;
    }

    await seedDemoDataIfNeeded(session.id, session.email);

    const [allPatients, allRecords, allActivities, odontogram] = await Promise.all([
      storage.getPatients(),
      storage.getRecords(),
      storage.getActivities(),
      storage.getOdontogram(session.id),
    ]);

    set({
      currentUser: session,
      patients: allPatients.filter((patient) => patient.ownerId === session.id),
      records: allRecords.filter((record) => record.ownerId === session.id),
      activityLog: allActivities.filter((activity) => activity.ownerId === session.id),
      odontogram,
      currentPage: 'patients',
      isLoading: false,
    });
  },

  register: async (fullName, email, password) => {
    const normalizedEmail = normalizeEmail(email);
    const users = await storage.getUsers();

    if (users.some((user) => normalizeEmail(user.email) === normalizedEmail)) {
      throw new Error('Email already exists');
    }

    const newUser: User = {
      id: generateId(),
      fullName,
      email: normalizedEmail,
      password,
      role: 'doctor',
      isActive: true,
    };

    const sessionResult = await storage.setSession(newUser);
    if (!sessionResult.success) {
      throw new Error(`Failed to save session: ${sessionResult.error.message}`);
    }

    set({ currentUser: newUser });
    await get().init();
  },

  login: async (email, password) => {
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      return authFailure('EMPTY_FIELDS');
    }

    if (normalizedEmail === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const result = await storage.setSession(demoAdmin);
      if (!result.success) {
        console.error('Failed to save admin session:', result.error);
        return authFailure('SERVER_ERROR');
      }

      set({ currentUser: demoAdmin });
      await get().init();
      await get().logActivity('login', 'Admin signed in');
      get().setToast('Signed in successfully.');
      return { success: true, user: demoAdmin };
    }

    try {
      const user = await storage.findUserByEmail(normalizedEmail);
      if (!user || user.password !== password) {
        return authFailure('INVALID_CREDENTIALS');
      }

      if (user.isActive === false) {
        return {
          success: false,
          code: 'ACCOUNT_INACTIVE',
          message: 'Your account is disabled. Please contact support.',
        };
      }

      const sessionResult = await storage.setSession(user);
      if (!sessionResult.success) {
        console.error('Failed to save session:', sessionResult.error);
        return authFailure('SERVER_ERROR');
      }

      set({ currentUser: user });
      await get().init();
      await get().logActivity('login', `${user.fullName} signed in`);
      get().setToast('Signed in successfully.');
      return { success: true, user };
    } catch (error) {
      console.error('Login error:', error);
      return authFailure('SERVER_ERROR');
    }
  },

  logout: async () => {
    await storage.clearSession();
    set({
      currentUser: null,
      patients: [],
      records: [],
      activityLog: [],
      currentPage: 'login',
      currentPatientId: null,
      currentRecordId: null,
    });
  },

  navigate: (page) => set({ currentPage: page }),

  openPatient: (id) => {
    set({
      currentPatientId: id,
      currentPage: 'patient-profile',
      profileTab: 'records',
    });
  },

  openRecord: (id) => set({ currentRecordId: id, currentPage: 'record-detail' }),

  openNewPatient: () => set({ editingPatientId: null, currentPage: 'new-patient' }),

  openNewRecord: () => {
    const currentPatientId = get().currentPatientId;
    if (!currentPatientId) return;
    set({ editingRecordId: null, currentPage: 'new-record' });
  },

  editPatient: (id) => set({ editingPatientId: id, currentPage: 'new-patient' }),

  editRecord: (id) => set({ editingRecordId: id, currentPage: 'new-record' }),

  openDeleteModal: (type, id) => set({ deleteModal: { type, id } }),

  closeDeleteModal: () => set({ deleteModal: null }),

  confirmDelete: async () => {
    const modal = get().deleteModal;
    if (!modal) return;
    if (modal.type === 'patient') {
      await get().deletePatient(modal.id);
      if (get().currentPage === 'patient-profile') {
        set({ currentPage: 'patients', currentPatientId: null });
      }
    } else {
      await get().deleteRecord(modal.id);
      if (get().currentPage === 'record-detail') {
        set({ currentPage: 'patient-profile', currentRecordId: null });
      }
    }
    set({ deleteModal: null });
  },

  openPrintModal: (patientId) => set({ printPatientId: patientId }),

  closePrintModal: () => set({ printPatientId: null }),

  setToast: (message) => set({ toastMessage: message }),

  clearToast: () => set({ toastMessage: null }),

  setSearchQuery: (query) => {
    const normalized = query.trim();
    set({ searchQuery: query });
    if (normalized && get().currentPage !== 'search') {
      set({ currentPage: 'search' });
    }
  },

  setPatientFilter: (filter) => set({ patientFilter: filter }),

  setProfileTab: (tab) => set({ profileTab: tab }),

  setSelectedCondition: (condition) => set({ selectedCondition: condition }),

  toggleToothState: async (patientId, toothNumber) => {
    const currentUser = get().currentUser;
    if (!currentUser) return;

    const currentOdontogram = { ...get().odontogram };
    const key = `dentfile_tooth_${patientId}_${toothNumber}`;
    const currentCondition = currentOdontogram[key];
    const activeCondition = get().selectedCondition;

    if (currentCondition === activeCondition) {
      delete currentOdontogram[key];
    } else {
      currentOdontogram[key] = activeCondition;
    }

    const result = await storage.setOdontogram(currentUser.id, currentOdontogram);
    if (!result.success) {
      console.error('Failed to save odontogram:', result.error);
      return;
    }

    set({ odontogram: currentOdontogram });
  },

  saveNote: async (patientId, note) => {
    const currentUser = get().currentUser;
    if (!currentUser) return;

    const result = await storage.setNote(currentUser.id, patientId, note);
    if (!result.success) {
      console.error(`Failed to save note for patient ${patientId}:`, result.error);
    }
  },

  resetOdontogram: async (patientId) => {
    const currentUser = get().currentUser;
    if (!currentUser) return;

    const od = { ...get().odontogram };
    Object.keys(od).forEach((key) => {
      if (key.startsWith(`dentfile_tooth_${patientId}_`)) {
        delete od[key];
      }
    });

    const result = await storage.setOdontogram(currentUser.id, od);
    if (!result.success) {
      console.error('Failed to reset odontogram:', result.error);
      return;
    }

    set({ odontogram: od });
  },

  exportJson: () => {
    const data = {
      patients: get().patients,
      records: get().records,
      exportedAt: new Date().toISOString(),
    };
    downloadJson(
      data,
      `dentfile-export-${new Date().toISOString().split('T')[0]}.json`
    );
  },

  exportCsv: (type) => {
    if (type === 'patients') {
      const rows = [
        [
          'ID',
          'Full Name',
          'Age',
          'Gender',
          'Phone',
          'Blood Type',
          'Allergies',
          'Medical History',
          'Created',
        ],
        ...get().patients.map((patient) => [
          patient.id,
          patient.fullName,
          patient.age,
          patient.gender,
          patient.phone || '',
          patient.bloodType || '',
          patient.allergies || '',
          patient.medicalHistory || '',
          patient.createdAt,
        ]),
      ];
      downloadCsv(
        rows,
        `dentfile-patients-${new Date().toISOString().split('T')[0]}.csv`
      );
    } else {
      const rows = [
        [
          'ID',
          'Patient ID',
          'Date',
          'Reason',
          'Diagnosis',
          'Treatment',
          'Materials',
          'Notes',
        ],
        ...get().records.map((record) => [
          record.id,
          record.patientId,
          record.date,
          record.reason,
          record.diagnosis,
          record.treatment,
          record.materials || '',
          record.notes || '',
        ]),
      ];
      downloadCsv(
        rows,
        `dentfile-records-${new Date().toISOString().split('T')[0]}.csv`
      );
    }
  },

  deleteOtherProfiles: async () => {
    const currentUser = get().currentUser;
    if (!currentUser || currentUser.role !== 'admin') return;

    const result = await storage.deleteNonAdminUsers(currentUser.id);
    if (!result.success) {
      console.error('Failed to delete other profiles:', result.error);
      return;
    }

    await get().init();
    get().setToast('Deleted other demo profiles successfully.');
  },

  resetToSeedData: async () => {
    await storage.clearAll();
    await get().init();
  },

  savePatient: async (payload) => {
    const currentUser = get().currentUser;
    if (!currentUser) throw new Error('Unauthorized');

    const patient: Patient = {
      id: payload.id || generateId(),
      ownerId: currentUser.id,
      fullName: payload.fullName,
      age: payload.age,
      gender: payload.gender,
      phone: payload.phone,
      bloodType: payload.bloodType,
      allergies: payload.allergies,
      medicalHistory: payload.medicalHistory,
      createdAt: payload.createdAt || new Date().toISOString(),
    };

    const result = await storage.savePatient(patient);
    if (!result.success) {
      throw new Error(`Failed to save patient: ${result.error.message}`);
    }

    set((state) => ({
      patients: state.patients.some((existing) => existing.id === patient.id)
        ? state.patients.map((existing) =>
            existing.id === patient.id ? patient : existing
          )
        : [...state.patients, patient],
    }));

    await get().logActivity(
      payload.id ? 'patient_updated' : 'patient_added',
      `${payload.id ? 'Updated' : 'Added'} patient: ${patient.fullName}`
    );
  },

  deletePatient: async (id) => {
    const currentUser = get().currentUser;
    if (!currentUser) return;

    const result = await storage.deletePatient(id);
    if (!result.success) {
      console.error('Failed to delete patient:', result.error);
      return;
    }

    set((state) => ({
      patients: state.patients.filter((patient) => patient.id !== id),
      records: state.records.filter((record) => record.patientId !== id),
    }));

    await get().logActivity('patient_deleted', `Deleted patient ${id}`);
  },

  saveRecord: async (payload) => {
    const currentUser = get().currentUser;
    if (!currentUser) throw new Error('Unauthorized');

    const patient = get().patients.find(
      (p) => p.id === payload.patientId && p.ownerId === currentUser.id
    );
    if (!patient) {
      throw new Error('Patient does not belong to user');
    }

    const record: RecordEntry = {
      id: payload.id || generateId(),
      ownerId: currentUser.id,
      patientId: payload.patientId,
      date: payload.date,
      reason: payload.reason,
      diagnosis: payload.diagnosis,
      treatment: payload.treatment,
      materials: payload.materials,
      notes: payload.notes,
      images: payload.images || [],
    };

    const result = await storage.saveRecord(record);
    if (!result.success) {
      throw new Error(`Failed to save record: ${result.error.message}`);
    }

    set((state) => ({
      records: state.records.some((existing) => existing.id === record.id)
        ? state.records.map((existing) =>
            existing.id === record.id ? record : existing
          )
        : [...state.records, record],
    }));

    await get().logActivity(
      payload.id ? 'record_updated' : 'record_added',
      `${payload.id ? 'Updated' : 'Added'} record: ${record.diagnosis}`
    );
  },

  deleteRecord: async (id) => {
    const currentUser = get().currentUser;
    if (!currentUser) return;

    const result = await storage.deleteRecord(id);
    if (!result.success) {
      console.error('Failed to delete record:', result.error);
      return;
    }

    set((state) => ({
      records: state.records.filter((record) => record.id !== id),
    }));

    await get().logActivity('record_deleted', `Deleted record ${id}`);
  },

  logActivity: async (action, detail) => {
    const currentUser = get().currentUser;
    if (!currentUser) return;

    const entry: ActivityEntry = {
      id: generateId(),
      ownerId: currentUser.id,
      action,
      detail,
      at: new Date().toISOString(),
    };

    const result = await storage.logActivity(entry);
    if (!result.success) {
      console.error('Failed to log activity:', result.error);
      return;
    }

    set((state) => ({ activityLog: [...state.activityLog, entry] }));
  },
}));

export function StoreInitializer() {
  const initialized = useRef(false);

  useLayoutEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    useAppStore.getState().init();
  }, []);

  return null;
}
