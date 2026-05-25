import { db } from './index';
import type { ActivityEntry } from '@/types';

export const activityRepository = {
  async getByOwner(ownerId: string): Promise<ActivityEntry[]> {
    return db.activities.where('ownerId').equals(ownerId).toArray();
  },

  async log(entry: ActivityEntry): Promise<void> {
    await db.activities.put(entry);
  },

  async deleteByOwner(ownerId: string): Promise<void> {
    await db.activities.where('ownerId').equals(ownerId).delete();
  },
};
