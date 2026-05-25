import { useEffect, useState } from 'react';
import { storage } from '@/lib/persistence';
import type { RecordEntry } from '@/types';

export function useRecords(ownerId: string | null) {
  const [records, setRecords] = useState<RecordEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!ownerId) {
        setRecords([]);
        setIsLoading(false);
        return;
      }

      try {
        const allRecords = await storage.getRecords();
        if (!active) return;
        setRecords(allRecords.filter((record) => record.ownerId === ownerId));
      } catch (error) {
        console.error('Failed to load records:', error);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [ownerId]);

  return { records, isLoading };
}
