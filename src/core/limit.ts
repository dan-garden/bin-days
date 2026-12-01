import type { Cache } from './cache.js';

/**
 * Counts uses of something in fixed windows of time, in the cache (Upstash in production, so it
 * holds across serverless instances), and says whether one more is allowed.
 *
 * shortcut: the count is read then written, not incremented atomically, so two requests in the
 * same instant can both pass; fine for protecting a budget, not for exact quotas.
 */
export function createLimiter(cache: Cache, now: () => number = Date.now) {
  return async function allow(key: string, limit: number, windowMs: number): Promise<boolean> {
    const window = Math.floor(now() / windowMs);
    const slot = `limit:${key}:${window}`;
    const used = (await cache.get<number>(slot)) ?? 0;
    if (used >= limit) return false;
    await cache.set(slot, used + 1, windowMs);
    return true;
  };
}
