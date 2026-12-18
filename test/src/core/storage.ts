import { logger } from './logger';

/** Minimal subset of the Web Storage API, injectable for tests. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Returns window.localStorage when usable, otherwise an in-memory fallback. */
export function resolveStorage(): StorageLike {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probe = '__nf_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return window.localStorage;
    }
  } catch {
    // Storage can be blocked (private mode, sandboxed iframe). Fall through.
  }
  return createMemoryStorage();
}

export function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

export const STORAGE_KEYS = {
  settings: 'netherforge.settings.v1',
  highScores: 'netherforge.highscores.v1',
  savedRun: 'netherforge.savedrun.v1',
} as const;

/**
 * Reads and validates a JSON blob. Any parse error or oversized payload is
 * treated as absent data — corrupt storage must never crash the game.
 */
export function readJson<T>(
  storage: StorageLike,
  key: string,
  validate: (raw: unknown) => T | null,
  maxBytes = 65536,
): T | null {
  try {
    const text = storage.getItem(key);
    if (text === null || text.length > maxBytes) return null;
    return validate(JSON.parse(text) as unknown);
  } catch (error) {
    logger.warn('storage', 'Ignoring unreadable stored data', { key, error: String(error) });
    return null;
  }
}

export function writeJson(storage: StorageLike, key: string, value: unknown): boolean {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    logger.warn('storage', 'Could not persist data', { key, error: String(error) });
    return false;
  }
}
