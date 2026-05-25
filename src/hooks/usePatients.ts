import { useEffect, useState } from 'react';
import { storage } from '@/lib/persistence';
import type { Patient } from '@/types';

export function usePatients(ownerId: string | null) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!ownerId) {
        setPatients([]);
        setIsLoading(false);
        return;
      }

      try {
        const allPatients = await storage.getPatients();
        if (!active) return;
        setPatients(allPatients.filter((patient) => patient.ownerId === ownerId));
      } catch (error) {
        console.error('Failed to load patients:', error);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [ownerId]);

  return { patients, isLoading };
}
