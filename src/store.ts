import crypto from 'node:crypto';
import type { User, RefreshToken } from './types';

const users = new Map<string, User>();
const refreshTokens = new Map<string, RefreshToken>();

const REFRESH_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

export function findUser(email: string): User | undefined {
  return users.get(email);
}

export function userExists(email: string): boolean {
  return users.has(email);
}

export function saveUser(email: string, passwordHash: string): void {
  users.set(email, { email, passwordHash });
}

export function createRefreshToken(email: string): string {
  const token = crypto.randomBytes(40).toString('hex');
  refreshTokens.set(token, {
    token,
    email,
    expiresAt: Date.now() + REFRESH_EXPIRY_MS,
  });
  return token;
}

export function consumeRefreshToken(token: string): string | null {
  const stored = refreshTokens.get(token);
  if (!stored) return null;
  if (Date.now() > stored.expiresAt) {
    refreshTokens.delete(token);
    return null;
  }
  refreshTokens.delete(token);
  return stored.email;
}

export function deleteRefreshToken(token: string): void {
  refreshTokens.delete(token);
}
