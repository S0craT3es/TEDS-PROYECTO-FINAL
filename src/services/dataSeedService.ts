import { db } from '@/db/index';
import { patientRepository } from '@/db/patients.repository';
import { recordRepository } from '@/db/records.repository';
import type { Patient, RecordEntry, User } from '@/types';

const ADMIN_EMAIL = 'dr.estrada@dentfile.com';
const ADMIN_ID = 'admin-demo-user';

export const DEMO_PATIENTS_DATA: Patient[] = [
  {
    id: 'p1',
    ownerId: ADMIN_ID,
    fullName: 'Maria González',
    age: 34,
    gender: 'Female',
    phone: '+1 555 1111',
    bloodType: 'O+',
    allergies: 'None',
    medicalHistory: 'No relevant medical history.',
    createdAt: '2025-01-12T08:30:00.000Z',
  },
  {
    id: 'p2',
    ownerId: ADMIN_ID,
    fullName: 'Carlos Mendoza',
    age: 47,
    gender: 'Male',
    phone: '+1 555 2222',
    bloodType: 'A-',
    allergies: 'Penicillin',
    medicalHistory: 'Hypertension controlled with medication.',
    createdAt: '2025-02-04T12:10:00.000Z',
  },
  {
    id: 'p3',
    ownerId: ADMIN_ID,
    fullName: 'Alejandra Ruiz',
    age: 29,
    gender: 'Female',
    phone: '+1 555 3333',
    bloodType: 'B+',
    allergies: 'Aspirin',
    medicalHistory: 'History of TMJ disorder.',
    createdAt: '2025-03-22T11:05:00.000Z',
  },
  {
    id: 'p4',
    ownerId: ADMIN_ID,
    fullName: 'Luis Pérez',
    age: 56,
    gender: 'Male',
    phone: '+1 555 4444',
    bloodType: 'AB+',
    allergies: 'None',
    medicalHistory: 'Type 2 diabetes, managed with diet.',
    createdAt: '2025-04-10T09:20:00.000Z',
  },
  {
    id: 'p5',
    ownerId: ADMIN_ID,
    fullName: 'Fernanda Castillo',
    age: 22,
    gender: 'Female',
    phone: '+1 555 5555',
    bloodType: 'O-',
    allergies: 'Latex',
    medicalHistory: 'Occasional migraines, no medication.',
    createdAt: '2025-05-18T14:45:00.000Z',
  },
];

export const DEMO_RECORDS_DATA: RecordEntry[] = [
  {
    id: 'r1',
    ownerId: ADMIN_ID,
    patientId: 'p1',
    date: '2024-12-01',
    reason: 'Annual exam and cleaning',
    diagnosis: 'Minor plaque accumulation',
    treatment: 'Prophylaxis and fluoride varnish',
    materials: 'Fluoride varnish',
    notes: 'Patient advised to improve flossing technique.',
  },
  {
    id: 'r2',
    ownerId: ADMIN_ID,
    patientId: 'p2',
    date: '2025-01-15',
    reason: 'Tooth sensitivity',
    diagnosis: 'Enamel erosion on lower bicuspids',
    treatment: 'Desensitizing gel and night guard referral',
    materials: 'Fluoride gel',
    notes: 'Recommend review in 6 weeks.',
  },
  {
    id: 'r3',
    ownerId: ADMIN_ID,
    patientId: 'p3',
    date: '2025-02-08',
    reason: 'Discolored composite filling',
    diagnosis: 'Marginal staining on tooth #11',
    treatment: 'Replacement composite restoration',
    materials: 'A2 composite resin',
    notes: 'Discussed cosmetic whitening options.',
  },
  {
    id: 'r4',
    ownerId: ADMIN_ID,
    patientId: 'p4',
    date: '2025-03-02',
    reason: 'Sore gum',
    diagnosis: 'Localized gingivitis around lower molars',
    treatment: 'Scaling and root planing',
    materials: 'Ultrasonic scaler',
    notes: 'Good home care reinforced.',
  },
  {
    id: 'r5',
    ownerId: ADMIN_ID,
    patientId: 'p5',
    date: '2025-03-25',
    reason: 'Routine check',
    diagnosis: 'Healthy dentition, mild crowding upper anterior',
    treatment: 'Full mouth exam, X-rays (bitewings + panoramic). Prophylaxis.',
    materials: 'Fluoride varnish',
    notes: 'Discussed orthodontic options — patient interested in clear aligners. Referred to ortho consult.',
  },
];

export const adminUser: User = {
  id: ADMIN_ID,
  fullName: 'Dr. Steven Estrada',
  email: ADMIN_EMAIL,
  password: 'password123',
  role: 'admin',
  isActive: true,
};

export async function seedDemoDataIfNeeded(userId: string, userEmail: string): Promise<boolean> {
  if (userEmail !== ADMIN_EMAIL) {
    return false;
  }

  const seededKey = `seeded_${userId}`;
  const alreadySeeded = await db.meta.get(seededKey);
  if (alreadySeeded) {
    return true;
  }

  try {
    await db.transaction('rw', [db.patients, db.records, db.meta], async () => {
      await db.patients.bulkPut(DEMO_PATIENTS_DATA);
      await db.records.bulkPut(DEMO_RECORDS_DATA);
      await db.meta.put({ key: seededKey, value: 'true' });
    });
    return true;
  } catch (error) {
    if (typeof window !== 'undefined') {
      console.error('Failed to seed demo data:', error);
    }
    return false;
  }
}

export async function clearDatabase(keepSession = true): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.patients,
      db.records,
      db.activities,
      db.odontograms,
      db.notes,
      db.meta,
      db.sessions,
    ],
    async () => {
      await db.patients.clear();
      await db.records.clear();
      await db.activities.clear();
      await db.odontograms.clear();
      await db.notes.clear();
      await db.meta.clear();
      if (!keepSession) {
        await db.sessions.clear();
      }
    }
  );
}
