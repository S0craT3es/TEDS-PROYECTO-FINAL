import { db } from './index';
import type { OdontogramEntry } from './schema';

export const odontogramRepository = {
  async getByOwner(ownerId: string): Promise<OdontogramEntry[]> {
    return db.odontograms.where('ownerId').equals(ownerId).toArray();
  },

  async getByPatient(patientId: string): Promise<OdontogramEntry | undefined> {
    return db.odontograms.where('patientId').equals(patientId).first();
  },

  async save(entry: OdontogramEntry): Promise<void> {
    await db.odontograms.put(entry);
  },

  async deleteByPatient(patientId: string): Promise<void> {
    await db.odontograms.where('patientId').equals(patientId).delete();
  },
};
