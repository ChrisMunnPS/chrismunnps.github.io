import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CONTROLLER,
  DEFAULT_KEYBOARD,
  GAME_ACTIONS,
  cloneSettings,
  defaultSettings,
  sanitizeSettings,
  triggerThreshold,
} from '../src/config/settings';
import { SettingsStore } from '../src/config/SettingsStore';
import {
  createMemoryStorage,
  readJson,
  STORAGE_KEYS,
  writeJson,
  type StorageLike,
} from '../src/core/storage';

describe('default settings and cloning', () => {
  it('matches the documented default controls', () => {
    const s = defaultSettings();
    expect(s.keyboard.leftFlipper).toEqual(['ArrowLeft', 'KeyA']);
    expect(s.keyboard.rightFlipper).toEqual(['ArrowRight', 'KeyD']);
    expect(s.keyboard.launch).toEqual(['Space']);
    expect(s.keyboard.nudgeLeft).toEqual(['KeyZ']);
    expect(s.keyboard.nudgeRight).toEqual(['KeyX']);
    expect(s.keyboard.nudgeForward).toEqual(['ArrowDown']);
    expect(s.keyboard.pause).toEqual(['KeyP', 'Escape']);
    expect(s.controller).toEqual(DEFAULT_CONTROLLER);
    expect(s.controller).toEqual({
      leftFlipper: 6,
      rightFlipper: 7,
      launch: 0,
      pause: 9,
      dpadUp: 12,
      dpadDown: 13,
      dpadLeft: 14,
      dpadRight: 15,
    });
    expect(s.controllerDeadzone).toBe(0.25);
    expect(s.controllerTriggerSensitivity).toBe(0.5);
    expect(s.graphics.quality).toBe('high');
    expect(s.accessibility).toEqual({
      reducedMotion: false,
      highContrast: false,
      colorBlindPatterns: false,
      reducedFlashing: false,
    });
  });

  it('returns independent objects every call', () => {
    const a = defaultSettings();
    const b = defaultSettings();
    a.keyboard.launch.push('Enter');
    a.controller.pause = 8;
    expect(b.keyboard.launch).toEqual(['Space']);
    expect(defaultSettings().keyboard.launch).toEqual(['Space']);
  });

  it('deep-clones settings so drafts never alias the source', () => {
    const source = defaultSettings();
    const copy = cloneSettings(source);
    copy.keyboard.leftFlipper.push('KeyQ');
    copy.controller.leftFlipper = 4;
    copy.audio.master = 0.1;
    copy.graphics.quality = 'low';
    copy.accessibility.highContrast = true;
    expect(source.keyboard.leftFlipper).toEqual(DEFAULT_KEYBOARD.leftFlipper);
    expect(source.controller.leftFlipper).toBe(DEFAULT_CONTROLLER.leftFlipper);
    expect(source.audio.master).toBe(0.8);
    expect(source.graphics.quality).toBe('high');
    expect(source.accessibility.highContrast).toBe(false);
  });
});

describe('controller trigger threshold', () => {
  it('maps sensitivity 0..1 onto a decreasing threshold curve', () => {
    expect(triggerThreshold(0)).toBeCloseTo(0.85);
    expect(triggerThreshold(0.5)).toBeCloseTo(0.525);
    expect(triggerThreshold(1)).toBeCloseTo(0.2);
  });

  it('clamps out-of-range sensitivity values', () => {
    expect(triggerThreshold(-3)).toBeCloseTo(0.85);
    expect(triggerThreshold(9)).toBeCloseTo(0.2);
  });
});

describe('sanitizeSettings', () => {
  it('falls back to defaults for non-object input', () => {
    expect(sanitizeSettings(null)).toEqual(defaultSettings());
    expect(sanitizeSettings(undefined)).toEqual(defaultSettings());
    expect(sanitizeSettings('corrupt')).toEqual(defaultSettings());
    expect(sanitizeSettings(42)).toEqual(defaultSettings());
    expect(sanitizeSettings([1, 2, 3])).toEqual(defaultSettings());
  });

  it('keeps valid values from every section', () => {
    const raw = {
      version: 1,
      keyboard: {
        leftFlipper: ['KeyQ', 'KeyQ', 'KeyE'],
        launch: ['Tab'],
      },
      controller: {
        ...DEFAULT_CONTROLLER,
        leftFlipper: 4,
        pause: 8,
      },
      controllerDeadzone: 0.4,
      controllerTriggerSensitivity: 0.75,
      audio: { master: 0.5, music: 0.25, sfx: 0.9, muted: true },
      graphics: { quality: 'medium', fullscreen: true },
      accessibility: {
        reducedMotion: true,
        highContrast: true,
        colorBlindPatterns: true,
        reducedFlashing: true,
      },
    };
    const s = sanitizeSettings(raw);
    expect(s.keyboard.leftFlipper).toEqual(['KeyQ', 'KeyE']);
    expect(s.keyboard.launch).toEqual(['Tab']);
    expect(s.keyboard.nudgeLeft).toEqual(DEFAULT_KEYBOARD.nudgeLeft);
    expect(s.controller.leftFlipper).toBe(4);
    expect(s.controller.pause).toBe(8);
    expect(s.controller.rightFlipper).toBe(7);
    expect(s.controllerDeadzone).toBe(0.4);
    expect(s.controllerTriggerSensitivity).toBe(0.75);
    expect(s.audio).toEqual({ master: 0.5, music: 0.25, sfx: 0.9, muted: true });
    expect(s.graphics).toEqual({ quality: 'medium', fullscreen: true });
    expect(s.accessibility).toEqual({
      reducedMotion: true,
      highContrast: true,
      colorBlindPatterns: true,
      reducedFlashing: true,
    });
  });

  it('rejects malformed keyboard bindings', () => {
    const s = sanitizeSettings({
      keyboard: {
        // Not an array -> default kept.
        launch: 'Space',
        // Every code invalid -> default kept.
        leftFlipper: ['<script>', 'Key A', '', 42, null, 'Key-Too-Long-With-Dashes'],
        // Oversized valid list -> truncated to four unique codes.
        rightFlipper: ['KeyA', 'KeyB', 'KeyC', 'KeyD', 'KeyE', 'KeyA'],
        // Mixed invalid and valid entries.
        nudgeLeft: ['KeyZ', 17, 'Key\tQ', 'KeyR'],
        // Empty list -> default kept.
        pause: [],
      },
    });
    expect(s.keyboard.launch).toEqual(DEFAULT_KEYBOARD.launch);
    expect(s.keyboard.leftFlipper).toEqual(DEFAULT_KEYBOARD.leftFlipper);
    expect(s.keyboard.rightFlipper).toEqual(['KeyA', 'KeyB', 'KeyC', 'KeyD']);
    expect(s.keyboard.nudgeLeft).toEqual(['KeyZ', 'KeyR']);
    expect(s.keyboard.pause).toEqual(DEFAULT_KEYBOARD.pause);
  });

  it('rejects out-of-range controller buttons and numeric values', () => {
    const s = sanitizeSettings({
      controller: {
        leftFlipper: -1,
        rightFlipper: 32,
        launch: 2.5,
        pause: '9',
        dpadUp: 99,
        dpadDown: 20,
        dpadLeft: null,
        dpadRight: 0,
      },
      controllerDeadzone: 5,
      controllerTriggerSensitivity: -2,
    });
    expect(s.controller.leftFlipper).toBe(6);
    expect(s.controller.rightFlipper).toBe(7);
    expect(s.controller.launch).toBe(0);
    expect(s.controller.pause).toBe(9);
    expect(s.controller.dpadUp).toBe(12);
    expect(s.controller.dpadDown).toBe(20);
    expect(s.controller.dpadLeft).toBe(14);
    expect(s.controller.dpadRight).toBe(0);
    expect(s.controllerDeadzone).toBe(0.6);
    expect(s.controllerTriggerSensitivity).toBe(0);

    const low = sanitizeSettings({ controllerDeadzone: -5 });
    expect(low.controllerDeadzone).toBe(0.05);
  });

  it('clamps audio levels and ignores unknown enum values and types', () => {
    const s = sanitizeSettings({
      audio: { master: 9, music: -1, sfx: 'loud', muted: 'yes' },
      graphics: { quality: 'ultra', fullscreen: 'no' },
      accessibility: { reducedMotion: 1, highContrast: true },
    });
    expect(s.audio).toEqual({ master: 1, music: 0, sfx: 0.8, muted: false });
    expect(s.graphics).toEqual({ quality: 'high', fullscreen: false });
    expect(s.accessibility.reducedMotion).toBe(false);
    expect(s.accessibility.highContrast).toBe(true);
    expect(s.accessibility.colorBlindPatterns).toBe(false);
    expect(s.accessibility.reducedFlashing).toBe(false);
  });

  it('drops unknown fields and never emits extra keys', () => {
    const s = sanitizeSettings({ evil: 'payload', audio: { master: 0.2, exploit: true } });
    expect(Object.keys(s).sort()).toEqual(
      [
        'accessibility',
        'audio',
        'controller',
        'controllerDeadzone',
        'controllerTriggerSensitivity',
        'graphics',
        'keyboard',
        'version',
      ].sort(),
    );
    expect(Object.keys(s.audio).sort()).toEqual(['master', 'music', 'muted', 'sfx']);
    expect('evil' in s).toBe(false);
    expect(Object.keys(s.keyboard).sort()).toEqual([...GAME_ACTIONS].sort());
  });

  it('is not vulnerable to prototype pollution payloads', () => {
    const hostile = JSON.parse(
      '{"__proto__":{"polluted":true},"keyboard":{"__proto__":{"launch":["KeyQ"]}}}',
    ) as unknown;
    const s = sanitizeSettings(hostile);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    expect(s.keyboard.launch).toEqual(['Space']);
  });
});

describe('SettingsStore persistence', () => {
  it('persists updates and notifies subscribers', () => {
    const storage = createMemoryStorage();
    const store = new SettingsStore(storage);
    const seen: number[] = [];
    const unsubscribe = store.subscribe((s) => seen.push(s.audio.master));

    store.update((draft) => {
      draft.audio.master = 0.35;
      draft.accessibility.highContrast = true;
      draft.controllerDeadzone = 99;
    });

    expect(store.get().audio.master).toBe(0.35);
    expect(store.get().accessibility.highContrast).toBe(true);
    // Updates are sanitized before they become current.
    expect(store.get().controllerDeadzone).toBe(0.6);
    expect(seen).toEqual([0.35]);

    const raw = storage.getItem(STORAGE_KEYS.settings);
    expect(raw).not.toBeNull();
    const reloaded = new SettingsStore(storage);
    expect(reloaded.get().audio.master).toBe(0.35);
    expect(reloaded.get().accessibility.highContrast).toBe(true);

    unsubscribe();
    store.update((draft) => {
      draft.audio.master = 0.4;
    });
    expect(seen).toEqual([0.35]);
  });

  it('returns snapshots that cannot mutate internal state', () => {
    const store = new SettingsStore(createMemoryStorage());
    const snap = store.snapshot();
    snap.audio.master = 0.01;
    snap.keyboard.launch.push('KeyQ');
    expect(store.get().audio.master).toBe(0.8);
    expect(store.get().keyboard.launch).toEqual(['Space']);
  });

  it('recovers from corrupt or hostile stored payloads', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_KEYS.settings, '{not json');
    expect(new SettingsStore(storage).get()).toEqual(defaultSettings());

    storage.setItem(STORAGE_KEYS.settings, JSON.stringify({ audio: { master: 'max' } }));
    const s = new SettingsStore(storage).get();
    expect(s.audio.master).toBe(0.8);
    expect(s.keyboard).toEqual(DEFAULT_KEYBOARD);
  });

  it('keeps working when storage throws', () => {
    const broken: StorageLike = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => undefined,
    };
    const store = new SettingsStore(broken);
    expect(store.get()).toEqual(defaultSettings());
    expect(() =>
      store.update((draft) => {
        draft.audio.sfx = 0.5;
      }),
    ).not.toThrow();
    expect(store.get().audio.sfx).toBe(0.5);
  });
});

describe('storage JSON helpers', () => {
  const parse = (raw: unknown): { ok: boolean } | null =>
    typeof raw === 'object' && raw !== null ? { ok: true } : null;

  it('returns null for missing, corrupt or oversized payloads', () => {
    const storage = createMemoryStorage();
    expect(readJson(storage, 'missing', parse)).toBeNull();
    storage.setItem('bad', '{');
    expect(readJson(storage, 'bad', parse)).toBeNull();
    storage.setItem('big', JSON.stringify('x'.repeat(200)));
    expect(readJson(storage, 'big', parse, 64)).toBeNull();
    storage.setItem('good', JSON.stringify({ ok: true }));
    expect(readJson(storage, 'good', parse)).toEqual({ ok: true });
    storage.setItem('rejected', JSON.stringify('nope'));
    expect(readJson(storage, 'rejected', parse)).toBeNull();
  });

  it('reports write failures instead of throwing', () => {
    const storage = createMemoryStorage();
    expect(writeJson(storage, 'k', { a: 1 })).toBe(true);
    expect(storage.getItem('k')).toBe('{"a":1}');
    const broken: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => undefined,
    };
    expect(writeJson(broken, 'k', { a: 1 })).toBe(false);
  });
});
