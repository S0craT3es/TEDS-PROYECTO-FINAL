export type Patient = {
  id: string;
  ownerId: string;
  fullName: string;
  age: number;
  gender: string;
  phone?: string;
  bloodType?: string;
  allergies?: string;
  medicalHistory?: string;
  createdAt: string;
};

export type RecordEntry = {
  id: string;
  ownerId: string;
  patientId: string;
  date: string;
  reason: string;
  diagnosis: string;
  treatment: string;
  materials?: string;
  notes?: string;
  images?: string[];
};

export type ActivityEntry = {
  id: string;
  ownerId: string;
  action: 'login' | 'patient_added' | 'patient_updated' | 'patient_deleted' | 'record_added' | 'record_updated' | 'record_deleted';
  detail: string;
  at: string;
};

export type Role = 'admin' | 'doctor';

export type User = {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: Role;
  isActive?: boolean;
};

export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_INACTIVE'
  | 'EMPTY_FIELDS'
  | 'SERVER_ERROR';

export type AuthResult =
  | { success: true; user: User }
  | { success: false; message: string; code: AuthErrorCode };

export type NavPage =
  | 'login'
  | 'patients'
  | 'records'
  | 'analytics'
  | 'settings'
  | 'new-patient'
  | 'patient-profile'
  | 'new-record'
  | 'record-detail'
  | 'search';

export type ProfileTab = 'records' | 'odontogram' | 'notes' | 'activity';

export type PatientFilter = 'all' | 'recent' | 'male' | 'female';

export type DeleteModal = {
  type: 'patient' | 'record';
  id: string;
} | null;

export type ToothCondition =
  | 'healthy'
  | 'caries'
  | 'restoration'
  | 'missing'
  | 'crown'
  | 'extraction'
  | 'implant'
  | 'rct';

export type ClinicProfile = {
  clinicName: string;
  doctorName: string;
  specialty: string;
  licenseNumber: string;
  address: string;
  phone: string;
};
