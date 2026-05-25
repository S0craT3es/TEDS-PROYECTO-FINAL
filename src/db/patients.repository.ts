import { db } from './index';
import type { Patient } from '@/types';

export const patientRepository = {
  async getByOwner(ownerId: string): Promise<Patient[]> {
    return db.patients.where('ownerId').equals(ownerId).toArray();
  },

  async getById(id: string): Promise<Patient | undefined> {
    return db.patients.get(id);
  },

  async save(patient: Patient): Promise<void> {
    await db.patients.put(patient);
  },

  async deleteById(id: string): Promise<void> {
    await db.patients.delete(id);
  },

  async deleteByOwner(ownerId: string): Promise<void> {
    await db.patients.where('ownerId').equals(ownerId).delete();
  },
};
