import Dexie, { Table } from 'dexie';
import type { DentFileDBSchema, OdontogramEntry, NoteEntry, SessionEntry, MetaEntry } from './schema';
import type { Patient, RecordEntry, ActivityEntry, User } from '@/types';

export class DentFileDB extends Dexie {
  users!: Table<User, string>;
  sessions!: Table<SessionEntry, string>;
  patients!: Table<Patient, string>;
  records!: Table<RecordEntry, string>;
  activities!: Table<ActivityEntry, string>;
  odontograms!: Table<OdontogramEntry, string>;
  notes!: Table<NoteEntry, string>;
  meta!: Table<MetaEntry, string>;

  constructor() {
    super('DentFileDB');

    this.version(1).stores({
      users: 'id,email,ownerId',
      sessions: 'id,userId',
      patients: 'id,ownerId,fullName,createdAt',
      records: 'id,ownerId,patientId,date',
      activities: 'id,ownerId,action,at',
      odontograms: 'id,ownerId,patientId',
      notes: 'id,ownerId,patientId',
      meta: 'key',
    });
  }
}

export const db = new DentFileDB();

export async function openDB(): Promise<DentFileDB> {
  try {
    await db.open();
    return db;
  } catch (error) {
    if (typeof window !== 'undefined') {
      console.error('IndexedDB open error:', error);
    }
    throw error;
  }
}
