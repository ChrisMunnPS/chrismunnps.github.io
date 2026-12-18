import type { GameAction, Settings } from '../config/settings';
import { triggerThreshold } from '../config/settings';
import { clamp } from '../core/math';

export interface GamepadButtonLike {
  pressed: boolean;
  value: number;
  touched?: boolean;
}

export interface GamepadLike {
  id: string;
  index: number;
  connected: boolean;
  mapping?: string;
  buttons: readonly (GamepadButtonLike | undefined)[];
  axes: readonly number[];
}

export type GamepadSource = () => ArrayLike<GamepadLike | null | undefined>;
export type UiAction = 'up' | 'down' | 'left' | 'right' | 'confirm' | 'back' | 'pause';
export type CapturedBinding = { type: 'key'; code: string } | { type: 'button'; index: number };

export interface InputSnapshot {
  down: Record<GameAction, boolean>;
  pressed: Record<GameAction, boolean>;
  released: Record<GameAction, boolean>;
  nudgeX: number;
  nudgeY: number;
}

interface StatusEvent {
  type: 'gamepad-connected' | 'gamepad-disconnected';
  id: string;
}

const KEYBOARD_UI_MAP: Record<string, UiAction> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
  Space: 'confirm',
  Escape: 'back',
  KeyP: 'pause',
};

const PREVENT_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  'Enter',
  'NumpadEnter',
  'KeyZ',
  'KeyX',
  'KeyP',
  'Escape',
]);

function applyDeadzone(value: number, deadzone: number): number {
  const abs = Math.abs(value);
  if (abs <= deadzone) return 0;
  return Math.sign(value) * clamp((abs - deadzone) / (1 - deadzone), 0, 1);
}

function defaultGamepadSource(): GamepadSource {
  return () => {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return [];
    try {
      return navigator.getGamepads();
    } catch {
      return [];
    }
  };
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { tagName?: string; isContentEditable?: boolean };
  if (el.isContentEditable) return true;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT';
}

/**
 * Unified keyboard + Gamepad API input. Logical actions are merged so both
 * devices work simultaneously. UI navigation is exposed as a separate event
 * queue so menus and gameplay never fight over the same key press.
 */
export class InputManager {
  private readonly getSettings: () => Settings;
  private gamepadSource: GamepadSource;

  private readonly keysDown = new Set<string>();
  /** Keys pressed since the previous update(), so very short taps are never lost. */
  private readonly pressedKeys = new Set<string>();
  private readonly uiQueue: UiAction[] = [];
  private readonly statusQueue: StatusEvent[] = [];

  private down: Record<GameAction, boolean> = this.emptyActions();
  private prevDown: Record<GameAction, boolean> = this.emptyActions();
  private pressed: Record<GameAction, boolean> = this.emptyActions();
  private released: Record<GameAction, boolean> = this.emptyActions();

  private nudgeX = 0;
  private nudgeY = 0;
  private triggerStrength = { leftFlipper: 0, rightFlipper: 0 };

  private uiMode = false;
  private prevUi: Record<UiAction, boolean> = this.emptyUi();
  private prevGamepadId: string | null = null;
  private gamepadId: string | null = null;
  private attached = false;

  private capture: {
    callback: (binding: CapturedBinding) => void;
    prevButtons: boolean[];
    initialized: boolean;
  } | null = null;

  constructor(getSettings: () => Settings, gamepadSource?: GamepadSource) {
    this.getSettings = getSettings;
    this.gamepadSource = gamepadSource ?? defaultGamepadSource();
  }

  /** Test/helper hook to inject a synthetic gamepad source. */
  setGamepadSource(source: GamepadSource): void {
    this.gamepadSource = source;
  }

  attach(target: Window = window): void {
    if (this.attached) return;
    this.attached = true;
    target.addEventListener('keydown', this.onKeyDown, { passive: false });
    target.addEventListener('keyup', this.onKeyUp, { passive: false });
    target.addEventListener('blur', this.onBlur);
    target.addEventListener('gamepadconnected', this.onGamepadEvent);
    target.addEventListener('gamepaddisconnected', this.onGamepadEvent);
  }

  detach(target: Window = window): void {
    if (!this.attached) return;
    this.attached = false;
    target.removeEventListener('keydown', this.onKeyDown);
    target.removeEventListener('keyup', this.onKeyUp);
    target.removeEventListener('blur', this.onBlur);
    target.removeEventListener('gamepadconnected', this.onGamepadEvent);
    target.removeEventListener('gamepaddisconnected', this.onGamepadEvent);
  }

  setUIMode(enabled: boolean): void {
    this.uiMode = enabled;
  }

  get isUIMode(): boolean {
    return this.uiMode;
  }

  get activeGamepadId(): string | null {
    return this.gamepadId;
  }

  get activeControllerName(): string | null {
    const pad = this.findActiveGamepad();
    return pad ? gamepadDisplayName(pad.id) : null;
  }

  drainUiEvents(): UiAction[] {
    return this.uiQueue.splice(0, this.uiQueue.length);
  }

  drainStatusEvents(): StatusEvent[] {
    return this.statusQueue.splice(0, this.statusQueue.length);
  }

  /** Clears all held keys (used when the tab loses focus). */
  clearHeld(): void {
    this.keysDown.clear();
    this.pressedKeys.clear();
  }

  /**
   * Enters binding-capture mode: the next keyboard key press or controller
   * button press (that begins after capture starts) is delivered to the
   * callback instead of acting as game/UI input.
   */
  captureNext(callback: (binding: CapturedBinding) => void): void {
    this.clearHeld();
    this.capture = { callback, prevButtons: [], initialized: false };
  }

  cancelCapture(): void {
    this.capture = null;
  }

  get isCapturing(): boolean {
    return this.capture !== null;
  }

  get triggerValues(): { leftFlipper: number; rightFlipper: number } {
    return { ...this.triggerStrength };
  }

  snapshot(): InputSnapshot {
    return {
      down: { ...this.down },
      pressed: { ...this.pressed },
      released: { ...this.released },
      nudgeX: this.nudgeX,
      nudgeY: this.nudgeY,
    };
  }

  /** Raw keyboard handlers are public for tests and embedded input sources. */
  readonly handleKeyDown = (code: string, repeat = false): void => {
    if (this.capture) {
      if (repeat) return;
      const { callback } = this.capture;
      this.capture = null;
      this.clearHeld();
      callback({ type: 'key', code });
      return;
    }
    if (repeat) return;
    if (!this.keysDown.has(code)) this.pressedKeys.add(code);
    this.keysDown.add(code);
    if (this.uiMode) {
      const ui = KEYBOARD_UI_MAP[code];
      if (ui) this.uiQueue.push(ui);
    }
  };

  readonly handleKeyUp = (code: string): void => {
    this.keysDown.delete(code);
  };

  private readonly onKeyDown = (event: Event): void => {
    const e = event as KeyboardEvent;
    if (this.capture) {
      e.preventDefault();
      this.handleKeyDown(e.code, e.repeat);
      return;
    }
    if (isEditableTarget(e.target)) return;
    if (PREVENT_KEYS.has(e.code) || this.isBoundKey(e.code)) {
      e.preventDefault();
    }
    this.handleKeyDown(e.code, e.repeat);
  };

  private readonly onKeyUp = (event: Event): void => {
    const e = event as KeyboardEvent;
    if (this.capture) {
      e.preventDefault();
      return;
    }
    if (isEditableTarget(e.target)) return;
    if (PREVENT_KEYS.has(e.code) || this.isBoundKey(e.code)) {
      e.preventDefault();
    }
    this.handleKeyUp(e.code);
  };

  private readonly onBlur = (): void => {
    this.clearHeld();
  };

  private readonly onGamepadEvent = (): void => {
    // Polling in update() performs the real detection; refreshing immediately
    // keeps the active controller label accurate on the same frame.
    this.refreshGamepadIdentity();
  };

  private isBoundKey(code: string): boolean {
    const settings = this.getSettings();
    for (const action of Object.keys(settings.keyboard) as GameAction[]) {
      if (settings.keyboard[action].includes(code)) return true;
    }
    return false;
  }

  /**
   * Polls keyboards and controllers, recomputes edges, and queues controller
   * UI navigation. Call exactly once per rendered frame before reading state.
   */
  update(): void {
    const settings = this.getSettings();
    const pads = this.readPads();
    const pad = this.selectPad(pads);
    this.refreshGamepadIdentity(pads);

    const next = this.emptyActions();

    if (this.capture) {
      // Swallow gameplay transitions while waiting for a binding.
      if (pad && this.capture) {
        const cap = this.capture;
        const now = pad.buttons.map((b) => Boolean(b && (b.pressed || b.value >= 0.5)));
        if (!cap.initialized) {
          cap.prevButtons = now;
          cap.initialized = true;
        } else {
          const index = now.findIndex((down, i) => down && !cap.prevButtons[i]);
          if (index >= 0) {
            this.capture = null;
            this.pressedKeys.clear();
            this.triggerStrength.leftFlipper = 0;
            this.triggerStrength.rightFlipper = 0;
            this.nudgeX = 0;
            this.nudgeY = 0;
            for (const action of Object.keys(next) as GameAction[]) {
              this.pressed[action] = false;
              this.released[action] = false;
            }
            cap.callback({ type: 'button', index });
            if (!this.capture) {
              // The captured button is usually still held. Seed the edge
              // detectors with what is down right now so it cannot immediately
              // act as menu navigation (e.g. START opening pause, A confirming)
              // or as a gameplay press on the next frame.
              const held = this.padButtonState(pad, settings);
              this.prevUi = held.ui;
              this.prevDown = held.actions;
              this.down = { ...held.actions };
              this.triggerStrength = held.flipperStrength;
            }
            return;
          }
          cap.prevButtons = now;
        }
      }
      this.nudgeX = 0;
      this.nudgeY = 0;
      for (const action of Object.keys(next) as GameAction[]) {
        this.pressed[action] = false;
        this.released[action] = false;
      }
      this.pressedKeys.clear();
      this.prevDown = next;
      this.down = next;
      this.drainUiEvents();
      return;
    }

    // Keyboard contribution.
    const justPressed: Record<GameAction, boolean> = this.emptyActions();
    for (const action of Object.keys(next) as GameAction[]) {
      const codes = settings.keyboard[action];
      next[action] = codes.some((code) => this.keysDown.has(code));
      justPressed[action] = codes.some((code) => this.pressedKeys.has(code));
    }

    // Controller contribution.
    let gpUi: Record<UiAction, boolean>;
    if (pad) {
      const padState = this.padButtonState(pad, settings);
      this.triggerStrength = padState.flipperStrength;
      for (const action of Object.keys(next) as GameAction[]) {
        if (padState.actions[action]) next[action] = true;
      }
      gpUi = padState.ui;
    } else {
      gpUi = this.emptyUi();
      this.triggerStrength.leftFlipper = 0;
      this.triggerStrength.rightFlipper = 0;
    }

    // Gamepad UI edges (D-pad / A / B / Start).
    for (const ui of Object.keys(gpUi) as UiAction[]) {
      if (gpUi[ui] && !this.prevUi[ui] && this.uiMode) this.uiQueue.push(ui);
    }
    this.prevUi = gpUi;

    // Merged action edges. A keyboard tap that started and ended between two
    // frames still reports pressed for one frame.
    for (const action of Object.keys(next) as GameAction[]) {
      this.pressed[action] = (next[action] && !this.prevDown[action]) || justPressed[action];
      this.released[action] = !next[action] && this.prevDown[action];
    }
    this.pressedKeys.clear();
    this.prevDown = { ...next };
    this.down = next;

    // Analog stick -> nudge axes with deadzone.
    const dz = settings.controllerDeadzone;
    this.nudgeX = pad ? applyDeadzone(pad.axes[0] ?? 0, dz) : 0;
    this.nudgeY = pad ? applyDeadzone(pad.axes[1] ?? 0, dz) : 0;
  }

  private padButtonState(
    pad: GamepadLike,
    settings: Settings,
  ): {
    flipperStrength: { leftFlipper: number; rightFlipper: number };
    actions: Record<GameAction, boolean>;
    ui: Record<UiAction, boolean>;
  } {
    const threshold = triggerThreshold(settings.controllerTriggerSensitivity);
    const flipperStrength = { leftFlipper: 0, rightFlipper: 0 };
    const actions = this.emptyActions();
    for (const action of ['leftFlipper', 'rightFlipper'] as const) {
      const raw = this.readButtonValue(pad, settings.controller[action], action);
      flipperStrength[action] = clamp((raw - threshold) / Math.max(0.05, 1 - threshold), 0, 1);
      if (raw >= threshold) actions[action] = true;
    }
    for (const action of ['launch', 'pause'] as const) {
      if (this.readButtonValue(pad, settings.controller[action], action) >= 0.5)
        actions[action] = true;
    }
    return { flipperStrength, actions, ui: this.readUiState(pad, settings) };
  }

  private readUiState(pad: GamepadLike, settings: Settings): Record<UiAction, boolean> {
    return {
      up: this.isButtonDown(pad, settings.controller.dpadUp),
      down: this.isButtonDown(pad, settings.controller.dpadDown),
      left: this.isButtonDown(pad, settings.controller.dpadLeft),
      right: this.isButtonDown(pad, settings.controller.dpadRight),
      confirm: this.isButtonDown(pad, 0),
      back: this.isButtonDown(pad, 1),
      pause: this.isButtonDown(pad, settings.controller.pause),
    };
  }

  private readPads(): (GamepadLike | null | undefined)[] {
    try {
      const raw = this.gamepadSource();
      const out: (GamepadLike | null | undefined)[] = [];
      for (let i = 0; i < raw.length; i += 1) out.push(raw[i]);
      return out;
    } catch {
      return [];
    }
  }

  private selectPad(pads: (GamepadLike | null | undefined)[]): GamepadLike | null {
    for (const pad of pads) {
      if (pad && pad.connected !== false) return pad;
    }
    return null;
  }

  private findActiveGamepad(): GamepadLike | null {
    const pad = this.selectPad(this.readPads());
    if (pad) this.gamepadId = pad.id;
    return pad;
  }

  private refreshGamepadIdentity(pads?: (GamepadLike | null | undefined)[]): void {
    const list = pads ?? this.readPads();
    const pad = this.selectPad(list);
    const nextId = pad ? pad.id : null;
    if (nextId === this.prevGamepadId) return;
    if (this.prevGamepadId !== null) {
      this.statusQueue.push({ type: 'gamepad-disconnected', id: this.prevGamepadId });
    }
    if (nextId !== null) {
      this.statusQueue.push({ type: 'gamepad-connected', id: nextId });
    }
    this.prevGamepadId = nextId;
    this.gamepadId = nextId;
  }

  private readButtonValue(pad: GamepadLike, index: number, action: GameAction): number {
    const btn = pad.buttons[index];
    let value = btn ? (typeof btn.value === 'number' ? btn.value : btn.pressed ? 1 : 0) : 0;
    if (value > 1) value = 1;
    if (value < 0) value = 0;

    // Controllers with fewer than 8 buttons sometimes expose analog triggers
    // on axes 2 (left) and 5 (right), resting at -1. Only use this fallback when
    // the standard button slot does not exist, so right-stick axes cannot fire.
    if ((action === 'leftFlipper' || action === 'rightFlipper') && (index === 6 || index === 7)) {
      if (pad.buttons.length <= index) {
        const axisIndex = index === 6 ? 2 : 5;
        const axis = pad.axes[axisIndex];
        if (typeof axis === 'number') {
          value = Math.max(value, clamp((axis + 1) / 2, 0, 1));
        }
      }
    }
    return value;
  }

  private isButtonDown(pad: GamepadLike, index: number): boolean {
    const btn = pad.buttons[index];
    if (!btn) return false;
    return btn.pressed || btn.value >= 0.5;
  }

  private emptyActions(): Record<GameAction, boolean> {
    return {
      leftFlipper: false,
      rightFlipper: false,
      launch: false,
      nudgeLeft: false,
      nudgeRight: false,
      nudgeForward: false,
      pause: false,
    };
  }

  private emptyUi(): Record<UiAction, boolean> {
    return {
      up: false,
      down: false,
      left: false,
      right: false,
      confirm: false,
      back: false,
      pause: false,
    };
  }
}

/** Produces a friendly label from a Gamepad.id string. */
export function gamepadDisplayName(id: string): string {
  const lower = id.toLowerCase();
  if (lower.includes('xbox') || lower.includes('xinput')) return 'Xbox Controller';
  if (lower.includes('dualsense')) return 'PlayStation DualSense';
  if (lower.includes('dualshock') || lower.includes('playstation')) return 'PlayStation Controller';
  if (lower.includes('switch') || lower.includes('nintendo') || lower.includes('joy-con'))
    return 'Nintendo / Switch Controller';
  if (lower.includes('8bitdo')) return '8BitDo Controller';
  if (lower.includes('logitech')) return 'Logitech Controller';
  const cleaned = id
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length > 0 ? cleaned.slice(0, 42) : 'Standard Gamepad';
}
