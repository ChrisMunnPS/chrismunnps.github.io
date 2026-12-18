import {
  readJson,
  resolveStorage,
  STORAGE_KEYS,
  writeJson,
  type StorageLike,
} from '../core/storage';

export interface HighScoreEntry {
  name: string;
  score: number;
  cycle: number;
  date: string;
}

export const MAX_HIGH_SCORES = 10;
export const MAX_NAME_LENGTH = 12;

/** Removes control characters and markup-significant characters, trims and bounds length. */
export function sanitizeName(input: unknown): string {
  if (typeof input !== 'string') return 'SEEKER';
  // Strip control chars and angle brackets; collapse whitespace.
  let out = '';
  for (const ch of input) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 32 || code === 127) continue;
    if (ch === '<' || ch === '>' || ch === '&' || ch === '"' || ch === "'") continue;
    out += ch;
  }
  out = out.replace(/\s+/g, ' ').trim().toUpperCase().slice(0, MAX_NAME_LENGTH);
  return out.length > 0 ? out : 'SEEKER';
}

function validateEntry(raw: unknown): HighScoreEntry | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.score !== 'number' || !Number.isFinite(r.score) || r.score < 0) return null;
  const score = Math.floor(r.score);
  const cycle =
    typeof r.cycle === 'number' && Number.isFinite(r.cycle) ? Math.max(1, Math.floor(r.cycle)) : 1;
  const date =
    typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(r.date) ? r.date.slice(0, 10) : '';
  return { name: sanitizeName(r.name), score, cycle, date };
}

export function validateHighScores(raw: unknown): HighScoreEntry[] | null {
  if (!Array.isArray(raw)) return null;
  const entries = raw
    .slice(0, MAX_HIGH_SCORES * 2)
    .map(validateEntry)
    .filter((e): e is HighScoreEntry => e !== null);
  return sortEntries(entries).slice(0, MAX_HIGH_SCORES);
}

function sortEntries(entries: HighScoreEntry[]): HighScoreEntry[] {
  return [...entries].sort((a, b) => b.score - a.score || a.date.localeCompare(b.date));
}

/** Persistent local top-10 leaderboard. */
export class HighScoreStore {
  private entries: HighScoreEntry[];
  private readonly storage: StorageLike;

  constructor(storage: StorageLike = resolveStorage()) {
    this.storage = storage;
    this.entries = readJson(storage, STORAGE_KEYS.highScores, validateHighScores) ?? [];
  }

  all(): HighScoreEntry[] {
    return this.entries.map((e) => ({ ...e }));
  }

  highScore(): number {
    return this.entries[0]?.score ?? 0;
  }

  /** A score qualifies if the table has room or the score beats the lowest entry. */
  qualifies(score: number): boolean {
    if (score <= 0) return false;
    if (this.entries.length < MAX_HIGH_SCORES) return true;
    const lowest = this.entries[this.entries.length - 1];
    return lowest !== undefined && score > lowest.score;
  }

  /** Adds a qualifying score, persists it, and returns its 1-based rank (or 0 if it did not qualify). */
  add(name: string, score: number, cycle: number, now: Date = new Date()): number {
    if (!this.qualifies(score)) return 0;
    const entry: HighScoreEntry = {
      name: sanitizeName(name),
      score: Math.floor(score),
      cycle: Math.max(1, Math.floor(cycle)),
      date: now.toISOString().slice(0, 10),
    };
    const combined = sortEntries([...this.entries, entry]).slice(0, MAX_HIGH_SCORES);
    this.entries = combined;
    writeJson(this.storage, STORAGE_KEYS.highScores, this.entries);
    const rank = combined.findIndex((e) => e === entry);
    return rank + 1;
  }

  clear(): void {
    this.entries = [];
    writeJson(this.storage, STORAGE_KEYS.highScores, []);
  }
}
