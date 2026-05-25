import { db } from '@/db/index';
import { patientRepository } from '@/db/patients.repository';
import { recordRepository } from '@/db/records.repository';
import { odontogramRepository } from '@/db/odontograms.repository';
import { noteRepository } from '@/db/notes.repository';
import type { Patient } from '@/types';

export async function savePatient(patient: Patient): Promise<Patient> {
  await patientRepository.save(patient);
  return patient;
}

export async function deletePatient(ownerId: string, patientId: string): Promise<void> {
  await db.transaction(
    'rw',
    db.patients,
    db.records,
    db.odontograms,
    db.notes,
    async () => {
      await patientRepository.deleteById(patientId);
      await recordRepository.deleteByPatient(patientId);
      await odontogramRepository.deleteByPatient(patientId);
      await noteRepository.deleteByPatient(patientId);
    }
  );
}
