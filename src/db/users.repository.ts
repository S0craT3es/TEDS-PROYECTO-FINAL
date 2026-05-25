import { db } from './index';
import type { User } from '@/types';

export const userRepository = {
  async getAll(): Promise<User[]> {
    return db.users.toArray();
  },

  async findByEmail(email: string): Promise<User | undefined> {
    return db.users.where('email').equals(email).first();
  },

  async findById(id: string): Promise<User | undefined> {
    return db.users.get(id);
  },

  async save(user: User): Promise<void> {
    await db.users.put(user);
  },

  async delete(id: string): Promise<void> {
    await db.users.delete(id);
  },
};
