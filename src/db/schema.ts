import type { Patient, RecordEntry, ActivityEntry, ToothCondition, User } from '@/types';

export type OdontogramEntry = {
  id: string;
  ownerId: string;
  patientId: string;
  toothStates: Record<string, ToothCondition>;
};

export type NoteEntry = {
  id: string;
  ownerId: string;
  patientId: string;
  note: string;
};

export type SessionEntry = {
  id: 'current-session';
  userId: string;
  createdAt: string;
};

export type MetaEntry = {
  key: string;
  value: string;
};

export interface DentFileDBSchema {
  users: User;
  sessions: SessionEntry;
  patients: Patient;
  records: RecordEntry;
  activities: ActivityEntry;
  odontograms: OdontogramEntry;
  notes: NoteEntry;
  meta: MetaEntry;
}
