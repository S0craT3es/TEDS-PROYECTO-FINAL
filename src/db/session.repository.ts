import { db } from './index';
import type { SessionEntry } from './schema';

const CURRENT_SESSION_KEY: SessionEntry['id'] = 'current-session';

export const sessionRepository = {
  async getCurrentSession(): Promise<SessionEntry | undefined> {
    return db.sessions.get(CURRENT_SESSION_KEY);
  },

  async setCurrentSession(userId: string): Promise<void> {
    await db.sessions.put({
      id: CURRENT_SESSION_KEY,
      userId,
      createdAt: new Date().toISOString(),
    });
  },

  async clearCurrentSession(): Promise<void> {
    await db.sessions.delete(CURRENT_SESSION_KEY);
  },
};
