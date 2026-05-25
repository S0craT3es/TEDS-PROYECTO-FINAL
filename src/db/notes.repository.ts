import { db } from './index';
import type { NoteEntry } from './schema';

export const noteRepository = {
  async getByPatient(patientId: string): Promise<NoteEntry | undefined> {
    return db.notes.where('patientId').equals(patientId).first();
  },

  async save(entry: NoteEntry): Promise<void> {
    await db.notes.put(entry);
  },

  async deleteByPatient(patientId: string): Promise<void> {
    await db.notes.where('patientId').equals(patientId).delete();
  },
};
