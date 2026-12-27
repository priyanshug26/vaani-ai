/**
 * Lightweight client-side cache for credit optimization.
 * Avoids repeated Sarvam LLM and Bulbul TTS calls for identical inputs
 * within the same session (and optionally persisted in sessionStorage).
 */

const memoryCache = new Map<string, { value: unknown; expiresAt: number }>();

const DEFAULT_TTL_MS = 1000 * 60 * 30; // 30 minutes

export function makeCacheKey(prefix: string, payload: string): string {
  const normalized = payload.trim().toLowerCase().replace(/\s+/g, ' ');
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) | 0;
  }
  return `vaani_cache_${prefix}_${Math.abs(hash)}_${normalized.length}`;
}

export function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCached<T>(key: string, value: T, ttlMs = DEFAULT_TTL_MS): void {
  memoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}
