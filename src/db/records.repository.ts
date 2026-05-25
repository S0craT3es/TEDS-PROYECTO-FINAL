import { db } from './index';
import type { RecordEntry } from '@/types';

export const recordRepository = {
  async getByOwner(ownerId: string): Promise<RecordEntry[]> {
    return db.records.where('ownerId').equals(ownerId).toArray();
  },

  async getByPatient(patientId: string): Promise<RecordEntry[]> {
    return db.records.where('patientId').equals(patientId).toArray();
  },

  async getById(id: string): Promise<RecordEntry | undefined> {
    return db.records.get(id);
  },

  async save(record: RecordEntry): Promise<void> {
    await db.records.put(record);
  },

  async deleteById(id: string): Promise<void> {
    await db.records.delete(id);
  },

  async deleteByOwner(ownerId: string): Promise<void> {
    await db.records.where('ownerId').equals(ownerId).delete();
  },

  async deleteByPatient(patientId: string): Promise<void> {
    await db.records.where('patientId').equals(patientId).delete();
  },
};
