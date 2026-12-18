import { clamp } from '../core/math';

export type GameAction =
  'leftFlipper' | 'rightFlipper' | 'launch' | 'nudgeLeft' | 'nudgeRight' | 'nudgeForward' | 'pause';

export const GAME_ACTIONS: readonly GameAction[] = [
  'leftFlipper',
  'rightFlipper',
  'launch',
  'nudgeLeft',
  'nudgeRight',
  'nudgeForward',
  'pause',
];

/** Button indices are raw `Gamepad.buttons` indices (W3C Standard Gamepad layout). */
export interface ControllerBindings {
  leftFlipper: number;
  rightFlipper: number;
  launch: number;
  pause: number;
  dpadUp: number;
  dpadDown: number;
  dpadLeft: number;
  dpadRight: number;
}

export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface Settings {
  version: 1;
  keyboard: Record<GameAction, string[]>;
  controller: ControllerBindings;
  controllerDeadzone: number;
  controllerTriggerSensitivity: number;
  audio: {
    master: number;
    music: number;
    sfx: number;
    muted: boolean;
  };
  graphics: {
    quality: GraphicsQuality;
    fullscreen: boolean;
  };
  accessibility: {
    reducedMotion: boolean;
    highContrast: boolean;
    colorBlindPatterns: boolean;
    reducedFlashing: boolean;
  };
}

export const DEFAULT_KEYBOARD: Record<GameAction, string[]> = {
  leftFlipper: ['ArrowLeft', 'KeyA'],
  rightFlipper: ['ArrowRight', 'KeyD'],
  launch: ['Space'],
  nudgeLeft: ['KeyZ'],
  nudgeRight: ['KeyX'],
  nudgeForward: ['ArrowDown'],
  pause: ['KeyP', 'Escape'],
};

export const DEFAULT_CONTROLLER: ControllerBindings = {
  leftFlipper: 6,
  rightFlipper: 7,
  launch: 0,
  pause: 9,
  dpadUp: 12,
  dpadDown: 13,
  dpadLeft: 14,
  dpadRight: 15,
};

const KEYBOARD_ACTIONS = Object.keys(DEFAULT_KEYBOARD) as GameAction[];

export function defaultSettings(): Settings {
  return {
    version: 1,
    keyboard: Object.fromEntries(
      KEYBOARD_ACTIONS.map((a) => [a, [...DEFAULT_KEYBOARD[a]]]),
    ) as Record<GameAction, string[]>,
    controller: { ...DEFAULT_CONTROLLER },
    controllerDeadzone: 0.25,
    controllerTriggerSensitivity: 0.5,
    audio: {
      master: 0.8,
      music: 0.55,
      sfx: 0.8,
      muted: false,
    },
    graphics: {
      quality: 'high',
      fullscreen: false,
    },
    accessibility: {
      reducedMotion: false,
      highContrast: false,
      colorBlindPatterns: false,
      reducedFlashing: false,
    },
  };
}

/** Threshold applied to an analog trigger value. Higher sensitivity = lighter pull required. */
export function triggerThreshold(sensitivity: number): number {
  return clamp(0.85 - clamp(sensitivity, 0, 1) * 0.65, 0.2, 0.85);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function num(value: unknown, fallback: number, min: number, max: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? clamp(value, min, max) : fallback;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function keyCode(value: unknown): string | null {
  return typeof value === 'string' && /^[A-Za-z0-9]{1,24}$/.test(value) ? value : null;
}

function buttonIndex(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 31
    ? value
    : fallback;
}

/**
 * Validates untrusted data (localStorage can be edited by hand) and returns a
 * complete, safe settings object. Unknown fields are discarded.
 */
export function sanitizeSettings(raw: unknown): Settings {
  const base = defaultSettings();
  if (!isRecord(raw)) return base;

  if (isRecord(raw.keyboard)) {
    for (const action of KEYBOARD_ACTIONS) {
      const list = raw.keyboard[action];
      if (Array.isArray(list)) {
        const codes = list.map(keyCode).filter((k): k is string => k !== null);
        if (codes.length > 0) base.keyboard[action] = [...new Set(codes)].slice(0, 4);
      }
    }
  }

  if (isRecord(raw.controller)) {
    for (const action of Object.keys(DEFAULT_CONTROLLER) as (keyof ControllerBindings)[]) {
      base.controller[action] = buttonIndex(raw.controller[action], DEFAULT_CONTROLLER[action]);
    }
  }

  base.controllerDeadzone = num(raw.controllerDeadzone, base.controllerDeadzone, 0.05, 0.6);
  base.controllerTriggerSensitivity = num(
    raw.controllerTriggerSensitivity,
    base.controllerTriggerSensitivity,
    0,
    1,
  );

  if (isRecord(raw.audio)) {
    base.audio.master = num(raw.audio.master, base.audio.master, 0, 1);
    base.audio.music = num(raw.audio.music, base.audio.music, 0, 1);
    base.audio.sfx = num(raw.audio.sfx, base.audio.sfx, 0, 1);
    base.audio.muted = bool(raw.audio.muted, base.audio.muted);
  }

  if (isRecord(raw.graphics)) {
    const q = raw.graphics.quality;
    if (q === 'low' || q === 'medium' || q === 'high') base.graphics.quality = q;
    base.graphics.fullscreen = bool(raw.graphics.fullscreen, base.graphics.fullscreen);
  }

  if (isRecord(raw.accessibility)) {
    base.accessibility.reducedMotion = bool(
      raw.accessibility.reducedMotion,
      base.accessibility.reducedMotion,
    );
    base.accessibility.highContrast = bool(
      raw.accessibility.highContrast,
      base.accessibility.highContrast,
    );
    base.accessibility.colorBlindPatterns = bool(
      raw.accessibility.colorBlindPatterns,
      base.accessibility.colorBlindPatterns,
    );
    base.accessibility.reducedFlashing = bool(
      raw.accessibility.reducedFlashing,
      base.accessibility.reducedFlashing,
    );
  }

  return base;
}

export function cloneSettings(settings: Settings): Settings {
  return {
    ...settings,
    keyboard: Object.fromEntries(
      KEYBOARD_ACTIONS.map((a) => [a, [...settings.keyboard[a]]]),
    ) as Record<GameAction, string[]>,
    controller: { ...settings.controller },
    audio: { ...settings.audio },
    graphics: { ...settings.graphics },
    accessibility: { ...settings.accessibility },
  };
}
