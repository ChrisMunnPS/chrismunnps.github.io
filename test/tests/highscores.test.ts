import { describe, expect, it } from 'vitest';
import { createMemoryStorage, STORAGE_KEYS } from '../src/core/storage';
import {
  HighScoreStore,
  MAX_HIGH_SCORES,
  MAX_NAME_LENGTH,
  sanitizeName,
  validateHighScores,
} from '../src/game/highScores';

function score(value: number): Date {
  return new Date(Date.UTC(2026, 0, 1 + (value % 27)));
}

describe('sanitizeName', () => {
  it('uppercases, trims and bounds names', () => {
    expect(sanitizeName('  ada lovelace  ')).toBe('ADA LOVELACE');
    expect(sanitizeName('a'.repeat(40))).toBe('A'.repeat(MAX_NAME_LENGTH));
  });

  it('removes control characters and markup-significant characters', () => {
    expect(sanitizeName('A\u0000B\u001fC\u007fD')).toBe('ABCD');
    // Markup-significant characters are dropped and the result is cut to 12 chars.
    expect(sanitizeName('<script>alert("x")</script>')).toBe('SCRIPTALERT(');
    expect(sanitizeName('Tom & "Jerry"')).toBe('TOM JERRY');
    expect(sanitizeName('line\nbreak\ttab')).toBe('LINEBREAKTAB');
  });

  it('falls back to SEEKER for unusable input', () => {
    expect(sanitizeName('')).toBe('SEEKER');
    expect(sanitizeName('   ')).toBe('SEEKER');
    expect(sanitizeName('<>')).toBe('SEEKER');
    expect(sanitizeName(42)).toBe('SEEKER');
    expect(sanitizeName(null)).toBe('SEEKER');
    expect(sanitizeName(undefined)).toBe('SEEKER');
    expect(sanitizeName({ toString: () => 'HACK' })).toBe('SEEKER');
  });
});

describe('validateHighScores', () => {
  it('rejects non-arrays', () => {
    expect(validateHighScores(null)).toBeNull();
    expect(validateHighScores({})).toBeNull();
    expect(validateHighScores('[]')).toBeNull();
  });

  it('filters invalid entries, sanitizes names and sorts descending', () => {
    const raw = [
      { name: '<Low>', score: 100, cycle: 2, date: '2026-02-03T10:00:00.000Z' },
      { name: 'missing-score' },
      { name: 'negative', score: -5, cycle: 1 },
      { name: 'nan', score: Number.NaN, cycle: 1 },
      { name: 'string-score', score: '500', cycle: 1 },
      null,
      'entry',
      { name: '<High>', score: 900.9, cycle: 4.7, date: 'not-a-date' },
      { name: 'mid', score: 500, cycle: -3, date: '2026-03-04' },
    ];
    const entries = validateHighScores(raw);
    expect(entries).not.toBeNull();
    expect(entries?.map((e) => [e.name, e.score, e.cycle])).toEqual([
      ['HIGH', 900, 4],
      ['MID', 500, 1],
      ['LOW', 100, 2],
    ]);
    expect(entries?.[0]?.date).toBe('');
    expect(entries?.[1]?.date).toBe('2026-03-04');
    expect(entries?.[2]?.date).toBe('2026-02-03');
  });

  it('caps the work and the table size for oversized stored lists', () => {
    const raw = Array.from({ length: 60 }, (_, i) => ({
      name: `P${i}`,
      score: (i + 1) * 100,
      cycle: 1,
      date: '2026-01-01',
    }));
    const entries = validateHighScores(raw);
    // Only the first 20 raw rows are inspected, then the best 10 are kept.
    expect(entries).toHaveLength(MAX_HIGH_SCORES);
    expect(entries?.[0]?.score).toBe(2000);
    expect(entries?.[MAX_HIGH_SCORES - 1]?.score).toBe(1100);
  });
});

describe('HighScoreStore', () => {
  it('adds scores, ranks them and persists to storage', () => {
    const storage = createMemoryStorage();
    const store = new HighScoreStore(storage);
    expect(store.all()).toEqual([]);
    expect(store.highScore()).toBe(0);

    expect(store.add('<Ada>', 1200, 2, score(1))).toBe(1);
    expect(store.add('Bob', 3400.7, 3, score(2))).toBe(1);
    expect(store.add('Cyd', 500, 1, score(3))).toBe(3);

    expect(store.all().map((e) => [e.name, e.score, e.cycle])).toEqual([
      ['BOB', 3400, 3],
      ['ADA', 1200, 2],
      ['CYD', 500, 1],
    ]);
    expect(store.highScore()).toBe(3400);

    const reloaded = new HighScoreStore(storage);
    expect(reloaded.all()).toEqual(store.all());
    const raw = storage.getItem(STORAGE_KEYS.highScores);
    expect(raw).toContain('BOB');
  });

  it('refuses non-positive and non-qualifying scores', () => {
    const store = new HighScoreStore(createMemoryStorage());
    expect(store.qualifies(0)).toBe(false);
    expect(store.qualifies(-10)).toBe(false);
    expect(store.add('Zero', 0, 1, score(1))).toBe(0);
    expect(store.all()).toEqual([]);
  });

  it('keeps only the top ten once the table is full', () => {
    const store = new HighScoreStore(createMemoryStorage());
    for (let i = 0; i < MAX_HIGH_SCORES; i += 1) {
      // Descending scores fill each successive rank.
      expect(store.add(`P${i}`, 1900 - i * 100, 1, new Date(Date.UTC(2026, 0, 1 + i)))).toBe(i + 1);
    }
    expect(store.all()).toHaveLength(MAX_HIGH_SCORES);
    const lowest = store.all()[MAX_HIGH_SCORES - 1]?.score ?? 0;
    expect(lowest).toBe(1000);

    // Ties with the lowest score do not qualify; beating it does.
    expect(store.add('Tie', lowest, 1, score(30))).toBe(0);
    expect(store.add('Top', 9999, 5, new Date('2026-05-06T12:00:00Z'))).toBe(1);
    const entries = store.all();
    expect(entries).toHaveLength(MAX_HIGH_SCORES);
    expect(entries[0]).toMatchObject({ name: 'TOP', score: 9999, cycle: 5, date: '2026-05-06' });
    expect(entries.some((e) => e.name === 'TIE')).toBe(false);
    expect(entries.some((e) => e.score === 1000)).toBe(false);
    expect(store.highScore()).toBe(9999);
  });

  it('clears the table and persists the empty list', () => {
    const storage = createMemoryStorage();
    const store = new HighScoreStore(storage);
    store.add('Ada', 500, 1, score(1));
    store.clear();
    expect(store.all()).toEqual([]);
    expect(storage.getItem(STORAGE_KEYS.highScores)).toBe('[]');
    expect(new HighScoreStore(storage).all()).toEqual([]);
  });

  it('recovers from corrupt stored data', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_KEYS.highScores, 'not-json');
    expect(new HighScoreStore(storage).all()).toEqual([]);

    storage.setItem(
      STORAGE_KEYS.highScores,
      JSON.stringify([{ name: 'ok', score: 10, cycle: 1 }, { name: 'bad' }]),
    );
    expect(new HighScoreStore(storage).all()).toEqual([
      { name: 'OK', score: 10, cycle: 1, date: '' },
    ]);
  });

  it('returns copies so callers cannot mutate the board', () => {
    const store = new HighScoreStore(createMemoryStorage());
    store.add('Ada', 500, 1, score(1));
    const all = store.all();
    all[0]!.score = 1;
    all[0]!.name = 'HACK';
    all.pop();
    expect(store.all()).toHaveLength(1);
    expect(store.highScore()).toBe(500);
    expect(store.all()[0]?.name).toBe('ADA');
  });
});
