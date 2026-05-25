import { db } from '@/db/index';
import { patientRepository } from '@/db/patients.repository';
import { recordRepository } from '@/db/records.repository';
import { activityRepository } from '@/db/activities.repository';
import { odontogramRepository } from '@/db/odontograms.repository';
import { noteRepository } from '@/db/notes.repository';
import { sessionRepository } from '@/db/session.repository';
import { userRepository } from '@/db/users.repository';
import { clearDatabase, seedDemoDataIfNeeded } from '@/services/dataSeedService';
import type {
  Patient,
  RecordEntry,
  User,
  ActivityEntry,
  ToothCondition,
} from '@/types';
import type { OdontogramEntry, NoteEntry } from '@/db/schema';

export type StorageError = {
  code: 'QUOTA_EXCEEDED' | 'PARSE_ERROR' | 'WRITE_FAILED' | 'UNKNOWN';
  message: string;
  originalError?: Error;
};

export type PersistenceResult<T> =
  | { success: true; data: T }
  | { success: false; error: StorageError; data: T | null };

function createStorageError(
  code: StorageError['code'],
  message: string,
  originalError?: Error
): StorageError {
  return { code, message, originalError };
}

function logError(error: StorageError): void {
  if (typeof window !== 'undefined') {
    console.error(`[Storage Error] ${error.code}: ${error.message}`, error.originalError);
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizeUser(user: User): User {
  return {
    ...user,
    email: normalizeEmail(user.email),
  };
}

async function convertOdontogramRowsToMap(ownerId: string): Promise<Record<string, ToothCondition>> {
  const rows = await odontogramRepository.getByOwner(ownerId);
  return rows.reduce((acc, row) => ({ ...acc, ...row.toothStates }), {} as Record<string, ToothCondition>);
}

function buildOdontogramRows(
  ownerId: string,
  odontogram: Record<string, ToothCondition>
): OdontogramEntry[] {
  const grouped: Record<string, Record<string, ToothCondition>> = {};

  Object.entries(odontogram).forEach(([key, condition]) => {
    const match = key.match(/^dentfile_tooth_(.+?)_\d+$/);
    if (!match) return;

    const patientId = match[1];
    grouped[patientId] = grouped[patientId] || {};
    grouped[patientId][key] = condition;
  });

  return Object.entries(grouped).map(([patientId, toothStates]) => ({
    id: `${ownerId}_${patientId}`,
    ownerId,
    patientId,
    toothStates,
  }));
}

async function buildNoteEntry(
  ownerId: string,
  patientId: string,
  note: string
): Promise<NoteEntry> {
  return {
    id: `${ownerId}_${patientId}`,
    ownerId,
    patientId,
    note,
  };
}

export const storage = {
  getUsers: async (): Promise<User[]> => userRepository.getAll(),

  findUserByEmail: async (email: string): Promise<User | undefined> =>
    userRepository.findByEmail(normalizeEmail(email)),

  setUsers: async (users: User[]): Promise<PersistenceResult<User[]>> => {
    try {
      const normalized = users.map(normalizeUser);
      await db.users.clear();
      await db.users.bulkPut(normalized);
      return { success: true, data: normalized };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to persist users',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: users };
    }
  },

  deleteNonAdminUsers: async (adminId: string): Promise<PersistenceResult<string>> => {
    try {
      const users = await userRepository.getAll();
      const usersToDelete = users.filter((user) => user.id !== adminId);
      await Promise.all(usersToDelete.map((user) => userRepository.delete(user.id)));

      await db.transaction(
        'rw',
        db.users,
        db.sessions,
        db.patients,
        db.records,
        db.activities,
        db.odontograms,
        db.notes,
        async () => {
          await db.sessions.where('userId').notEqual(adminId).delete();
          await db.patients.where('ownerId').notEqual(adminId).delete();
          await db.records.where('ownerId').notEqual(adminId).delete();
          await db.activities.where('ownerId').notEqual(adminId).delete();
          await db.odontograms.where('ownerId').notEqual(adminId).delete();
          await db.notes.where('ownerId').notEqual(adminId).delete();
        }
      );

      return { success: true, data: adminId };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to delete non-admin users',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: adminId };
    }
  },

  getSession: async (): Promise<User | null> => {
    const session = await sessionRepository.getCurrentSession();
    if (!session) {
      return null;
    }

    const user = await userRepository.findById(session.userId);
    return user ?? null;
  },

  setSession: async (user: User | null): Promise<PersistenceResult<User | null>> => {
    try {
      if (user === null) {
        await sessionRepository.clearCurrentSession();
        return { success: true, data: null };
      }

      const normalized = normalizeUser(user);
      await userRepository.save(normalized);
      await sessionRepository.setCurrentSession(normalized.id);
      return { success: true, data: normalized };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to persist session',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: user };
    }
  },

  clearSession: async (): Promise<void> => {
    try {
      await sessionRepository.clearCurrentSession();
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to clear session',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
    }
  },

  getPatients: async (): Promise<Patient[]> => db.patients.toArray(),

  savePatient: async (patient: Patient): Promise<PersistenceResult<Patient>> => {
    try {
      await patientRepository.save(patient);
      return { success: true, data: patient };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to save patient',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: patient };
    }
  },

  deletePatient: async (id: string): Promise<PersistenceResult<string>> => {
    try {
      await patientRepository.deleteById(id);
      await recordRepository.deleteByPatient(id);
      await odontogramRepository.deleteByPatient(id);
      await noteRepository.deleteByPatient(id);
      return { success: true, data: id };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to delete patient',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: id };
    }
  },

  getRecords: async (): Promise<RecordEntry[]> => db.records.toArray(),

  saveRecord: async (record: RecordEntry): Promise<PersistenceResult<RecordEntry>> => {
    try {
      await recordRepository.save(record);
      return { success: true, data: record };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to save record',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: record };
    }
  },

  deleteRecord: async (id: string): Promise<PersistenceResult<string>> => {
    try {
      await recordRepository.deleteById(id);
      return { success: true, data: id };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to delete record',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: id };
    }
  },

  getActivities: async (): Promise<ActivityEntry[]> => db.activities.toArray(),

  logActivity: async (entry: ActivityEntry): Promise<PersistenceResult<ActivityEntry>> => {
    try {
      await activityRepository.log(entry);
      return { success: true, data: entry };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to log activity',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: entry };
    }
  },

  getOdontogram: async (ownerId: string): Promise<Record<string, ToothCondition>> => {
    if (!ownerId) return {};
    return convertOdontogramRowsToMap(ownerId);
  },

  setOdontogram: async (
    ownerId: string,
    odontogram: Record<string, ToothCondition>
  ): Promise<PersistenceResult<Record<string, ToothCondition>>> => {
    try {
      const rows = buildOdontogramRows(ownerId, odontogram);
      await db.transaction('rw', db.odontograms, async () => {
        await db.odontograms.bulkPut(rows);
      });
      return { success: true, data: odontogram };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to save odontogram',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: odontogram };
    }
  },

  getNote: async (patientId: string): Promise<string> => {
    const note = await noteRepository.getByPatient(patientId);
    return note?.note ?? '';
  },

  setNote: async (
    ownerId: string,
    patientId: string,
    note: string
  ): Promise<PersistenceResult<string>> => {
    try {
      const entry = await buildNoteEntry(ownerId, patientId, note);
      await noteRepository.save(entry);
      return { success: true, data: note };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        `Failed to save note for ${patientId}`,
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: note };
    }
  },

  isSeeded: async (userId: string): Promise<boolean> => {
    const result = await db.meta.get(`seeded_${userId}`);
    return result?.value === 'true';
  },

  markSeeded: async (userId: string): Promise<PersistenceResult<string>> => {
    try {
      await db.meta.put({ key: `seeded_${userId}`, value: 'true' });
      return { success: true, data: userId };
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to mark seeded',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
      return { success: false, error: storageError, data: userId };
    }
  },

  clearAll: async (): Promise<void> => {
    try {
      await clearDatabase(true);
    } catch (error) {
      const storageError = createStorageError(
        'WRITE_FAILED',
        'Failed to clear database',
        error instanceof Error ? error : new Error(String(error))
      );
      logError(storageError);
    }
  },
};

export { seedDemoDataIfNeeded };
