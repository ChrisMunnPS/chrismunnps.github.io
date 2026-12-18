import { cloneSettings, defaultSettings, sanitizeSettings, type Settings } from './settings';
import {
  readJson,
  resolveStorage,
  STORAGE_KEYS,
  writeJson,
  type StorageLike,
} from '../core/storage';

/** Loads, validates and persists player settings. */
export class SettingsStore {
  private current: Settings;
  private readonly storage: StorageLike;
  private readonly listeners = new Set<(settings: Settings) => void>();

  constructor(storage: StorageLike = resolveStorage()) {
    this.storage = storage;
    const loaded = readJson(this.storage, STORAGE_KEYS.settings, (raw) => sanitizeSettings(raw));
    this.current = loaded ?? defaultSettings();
  }

  get(): Settings {
    return this.current;
  }

  /** Snapshot safe to hand to UI code. */
  snapshot(): Settings {
    return cloneSettings(this.current);
  }

  update(mutator: (draft: Settings) => void): Settings {
    const draft = cloneSettings(this.current);
    mutator(draft);
    this.current = sanitizeSettings(draft);
    writeJson(this.storage, STORAGE_KEYS.settings, this.current);
    for (const listener of this.listeners) listener(this.current);
    return this.current;
  }

  replace(next: Settings): Settings {
    this.current = sanitizeSettings(next);
    writeJson(this.storage, STORAGE_KEYS.settings, this.current);
    for (const listener of this.listeners) listener(this.current);
    return this.current;
  }

  reset(): Settings {
    return this.replace(defaultSettings());
  }

  subscribe(listener: (settings: Settings) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
