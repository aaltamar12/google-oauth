import { createClient } from "redis";

const redis = createClient({ url: process.env.REDIS_URL ?? "redis://localhost:6379" });
redis.connect().catch(console.error);

const LOCK_TTL = 10; // seconds
const TOKEN_TTL = 60 * 60; // 1 hour

export async function storeTokens(
  userId: string,
  tokens: { accessToken: string; refreshToken: string; expiresAt: number }
): Promise<void> {
  await redis.set(`oauth:tokens:${userId}`, JSON.stringify(tokens), { EX: TOKEN_TTL });
}

export async function getTokens(userId: string) {
  const raw = await redis.get(`oauth:tokens:${userId}`);
  return raw ? JSON.parse(raw) : null;
}

/**
 * Acquire a per-user refresh lock to prevent concurrent token refresh races.
 * Returns true if the lock was acquired; false if another process holds it.
 */
export async function acquireRefreshLock(userId: string): Promise<boolean> {
  const result = await redis.set(`oauth:refresh_lock:${userId}`, "1", {
    NX: true,
    EX: LOCK_TTL,
  });
  return result === "OK";
}

export async function releaseRefreshLock(userId: string): Promise<void> {
  await redis.del(`oauth:refresh_lock:${userId}`);
}
