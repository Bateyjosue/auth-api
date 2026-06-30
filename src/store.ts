import type { User } from './types';

const users = new Map<string, User>();

export function findUser(username: string): User | undefined {
  return users.get(username);
}

export function userExists(username: string): boolean {
  return users.has(username);
}

export function saveUser(username: string, passwordHash: string): void {
  users.set(username, { username, passwordHash });
}
