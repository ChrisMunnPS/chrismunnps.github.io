import { beforeEach, describe, expect, it } from 'vitest';
import { defaultSettings, type Settings } from '../src/config/settings';
import {
  InputManager,
  gamepadDisplayName,
  type CapturedBinding,
  type GamepadButtonLike,
  type GamepadLike,
} from '../src/input/InputManager';

function makePad(overrides: Partial<GamepadLike> = {}): GamepadLike {
  const buttons: GamepadButtonLike[] = Array.from({ length: 17 }, () => ({
    pressed: false,
    value: 0,
    touched: false,
  }));
  return {
    id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b12)',
    index: 0,
    connected: true,
    mapping: 'standard',
    buttons,
    axes: [0, 0, 0, 0],
    ...overrides,
  };
}

function press(pad: GamepadLike, index: number, value = 1): void {
  (pad.buttons as GamepadButtonLike[])[index] = { pressed: value >= 0.5, value, touched: true };
}

function release(pad: GamepadLike, index: number): void {
  (pad.buttons as GamepadButtonLike[])[index] = { pressed: false, value: 0, touched: false };
}

interface Harness {
  settings: Settings;
  input: InputManager;
  pad: GamepadLike | null;
  pads: (GamepadLike | null)[];
}

function harness(withPad = false): Harness {
  const settings = defaultSettings();
  const pads: (GamepadLike | null)[] = [];
  const pad = withPad ? makePad() : null;
  if (pad) pads.push(pad);
  const input = new InputManager(
    () => settings,
    () => pads,
  );
  return { settings, input, pad, pads };
}

describe('keyboard input', () => {
  let h: Harness;
  beforeEach(() => {
    h = harness();
  });

  it('turns a held key into press, hold and release edges', () => {
    h.input.handleKeyDown('Space');
    h.input.update();
    let snap = h.input.snapshot();
    expect(snap.down.launch).toBe(true);
    expect(snap.pressed.launch).toBe(true);
    expect(snap.released.launch).toBe(false);

    h.input.update();
    snap = h.input.snapshot();
    expect(snap.down.launch).toBe(true);
    expect(snap.pressed.launch).toBe(false);

    h.input.handleKeyUp('Space');
    h.input.update();
    snap = h.input.snapshot();
    expect(snap.down.launch).toBe(false);
    expect(snap.released.launch).toBe(true);
    expect(snap.pressed.launch).toBe(false);

    h.input.update();
    expect(h.input.snapshot().released.launch).toBe(false);
  });

  it('never loses a tap that both starts and ends between two frames', () => {
    h.input.handleKeyDown('Space');
    h.input.handleKeyUp('Space');
    h.input.update();
    const snap = h.input.snapshot();
    expect(snap.pressed.launch).toBe(true);
    expect(snap.down.launch).toBe(false);
    expect(snap.released.launch).toBe(false);

    h.input.update();
    expect(h.input.snapshot().pressed.launch).toBe(false);
  });

  it('ignores auto-repeat keydown events', () => {
    h.input.handleKeyDown('ArrowLeft');
    h.input.update();
    h.input.handleKeyDown('ArrowLeft', true);
    h.input.update();
    expect(h.input.snapshot().pressed.leftFlipper).toBe(false);
    expect(h.input.snapshot().down.leftFlipper).toBe(true);
    h.input.handleKeyUp('ArrowLeft');
    h.input.update();
    expect(h.input.snapshot().down.leftFlipper).toBe(false);
  });

  it('supports both flippers, launch and nudge bindings simultaneously', () => {
    for (const code of ['ArrowLeft', 'KeyD', 'Space', 'KeyZ', 'KeyX', 'ArrowDown']) {
      h.input.handleKeyDown(code);
    }
    h.input.update();
    const snap = h.input.snapshot();
    expect(snap.down).toEqual({
      leftFlipper: true,
      rightFlipper: true,
      launch: true,
      nudgeLeft: true,
      nudgeRight: true,
      nudgeForward: true,
      pause: false,
    });
    expect(snap.pressed.nudgeLeft).toBe(true);
    expect(snap.pressed.nudgeForward).toBe(true);
  });

  it('respects remapped keyboard bindings', () => {
    h.settings.keyboard.leftFlipper = ['KeyQ'];
    h.settings.keyboard.pause = ['KeyP'];
    h.input.handleKeyDown('ArrowLeft');
    h.input.update();
    expect(h.input.snapshot().down.leftFlipper).toBe(false);
    h.input.handleKeyUp('ArrowLeft');
    h.input.handleKeyDown('KeyQ');
    h.input.update();
    expect(h.input.snapshot().down.leftFlipper).toBe(true);
    expect(h.input.snapshot().pressed.leftFlipper).toBe(true);
  });

  it('clears held keys on demand', () => {
    h.input.handleKeyDown('ArrowLeft');
    h.input.handleKeyDown('Space');
    h.input.update();
    h.input.clearHeld();
    h.input.update();
    const snap = h.input.snapshot();
    expect(snap.down.leftFlipper).toBe(false);
    expect(snap.down.launch).toBe(false);
  });

  it('queues menu navigation keys only while in UI mode', () => {
    h.input.setUIMode(true);
    for (const code of ['ArrowDown', 'KeyS', 'ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA']) {
      h.input.handleKeyDown(code);
      h.input.handleKeyUp(code);
    }
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual(['down', 'down', 'up', 'up', 'left', 'left']);
    expect(h.input.drainUiEvents()).toEqual([]);

    h.input.setUIMode(false);
    h.input.handleKeyDown('Enter');
    h.input.handleKeyUp('Enter');
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual([]);
  });

  it('maps Enter, Space, Escape and P to confirm, back and pause in menus', () => {
    h.input.setUIMode(true);
    for (const code of ['Enter', 'NumpadEnter', 'Space', 'Escape', 'KeyP', 'ArrowRight', 'KeyD']) {
      h.input.handleKeyDown(code);
      h.input.handleKeyUp(code);
    }
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual([
      'confirm',
      'confirm',
      'confirm',
      'back',
      'pause',
      'right',
      'right',
    ]);
  });

  it('treats KeyP and Escape as pause gameplay actions too', () => {
    h.input.handleKeyDown('Escape');
    h.input.update();
    expect(h.input.snapshot().down.pause).toBe(true);
    expect(h.input.snapshot().pressed.pause).toBe(true);
  });
});

describe('gamepad buttons, triggers and deadzones', () => {
  it('maps shoulder triggers to flippers using the trigger sensitivity curve', () => {
    const h = harness(true);
    const pad = h.pad!;

    press(pad, 6, 0.52);
    h.input.update();
    expect(h.input.snapshot().down.leftFlipper).toBe(false);
    expect(h.input.triggerValues.leftFlipper).toBe(0);

    // Default sensitivity 0.5 -> threshold 0.525.
    press(pad, 6, 0.525);
    h.input.update();
    expect(h.input.snapshot().down.leftFlipper).toBe(true);
    expect(h.input.snapshot().pressed.leftFlipper).toBe(true);
    expect(h.input.triggerValues.leftFlipper).toBeCloseTo(0, 6);

    press(pad, 6, 0.7625);
    h.input.update();
    expect(h.input.triggerValues.leftFlipper).toBeCloseTo(0.5, 5);
    expect(h.input.snapshot().pressed.leftFlipper).toBe(false);

    press(pad, 6, 1);
    h.input.update();
    expect(h.input.triggerValues.leftFlipper).toBeCloseTo(1, 5);
    expect(h.input.triggerValues.rightFlipper).toBe(0);
    expect(h.input.snapshot().down.rightFlipper).toBe(false);

    release(pad, 6);
    press(pad, 7, 0.9);
    h.input.update();
    expect(h.input.snapshot().down.rightFlipper).toBe(true);
    expect(h.input.triggerValues.rightFlipper).toBeCloseTo((0.9 - 0.525) / 0.475, 5);
    expect(h.input.triggerValues.leftFlipper).toBeCloseTo(0, 6);

    release(pad, 7);
    press(pad, 6, 0.8);
    h.input.update();
    release(pad, 6);
    h.input.update();
    expect(h.input.snapshot().released.leftFlipper).toBe(true);
    expect(h.input.triggerValues.leftFlipper).toBe(0);
  });

  it('changes how hard the trigger must be pulled with sensitivity', () => {
    const soft = harness(true);
    soft.settings.controllerTriggerSensitivity = 0; // threshold 0.85
    press(soft.pad!, 6, 0.6);
    soft.input.update();
    expect(soft.input.snapshot().down.leftFlipper).toBe(false);
    press(soft.pad!, 6, 0.85);
    soft.input.update();
    expect(soft.input.snapshot().down.leftFlipper).toBe(true);
    expect(soft.input.triggerValues.leftFlipper).toBeCloseTo(0, 6);

    const hair = harness(true);
    hair.settings.controllerTriggerSensitivity = 1; // threshold 0.2
    press(hair.pad!, 6, 0.2);
    hair.input.update();
    expect(hair.input.snapshot().down.leftFlipper).toBe(true);
    press(hair.pad!, 6, 0.6);
    hair.input.update();
    expect(hair.input.triggerValues.leftFlipper).toBeCloseTo(0.5, 5);
  });

  it('uses a 0.5 threshold for launch and pause buttons', () => {
    const h = harness(true);
    const pad = h.pad!;
    press(pad, 0, 0.49);
    press(pad, 9, 0.49);
    h.input.update();
    expect(h.input.snapshot().down.launch).toBe(false);
    expect(h.input.snapshot().down.pause).toBe(false);

    press(pad, 0, 0.5);
    press(pad, 9, 0.5);
    h.input.update();
    expect(h.input.snapshot().down.launch).toBe(true);
    expect(h.input.snapshot().down.pause).toBe(true);
    expect(h.input.snapshot().pressed.launch).toBe(true);
    expect(h.input.snapshot().pressed.pause).toBe(true);
  });

  it('applies deadzone and rescales analog stick nudges', () => {
    const h = harness(true);
    const pad = h.pad!;
    (pad.axes as number[])[0] = 0.25;
    (pad.axes as number[])[1] = -0.25;
    h.input.update();
    expect(h.input.snapshot().nudgeX).toBe(0);
    expect(h.input.snapshot().nudgeY).toBe(0);

    (pad.axes as number[])[0] = 0.45;
    (pad.axes as number[])[1] = -0.6;
    h.input.update();
    expect(h.input.snapshot().nudgeX).toBeCloseTo((0.45 - 0.25) / 0.75, 6);
    expect(h.input.snapshot().nudgeY).toBeCloseTo(-(0.6 - 0.25) / 0.75, 6);

    (pad.axes as number[])[0] = -1;
    (pad.axes as number[])[1] = 1;
    h.input.update();
    expect(h.input.snapshot().nudgeX).toBe(-1);
    expect(h.input.snapshot().nudgeY).toBe(1);

    h.settings.controllerDeadzone = 0.5;
    (pad.axes as number[])[0] = 0.5;
    h.input.update();
    expect(h.input.snapshot().nudgeX).toBe(0);
    (pad.axes as number[])[0] = 0.75;
    h.input.update();
    expect(h.input.snapshot().nudgeX).toBeCloseTo(0.5, 6);
  });

  it('zeroes analog state when the controller disconnects', () => {
    const h = harness(true);
    const pad = h.pad!;
    press(pad, 6, 1);
    (pad.axes as number[])[0] = 0.9;
    h.input.update();
    expect(h.input.snapshot().down.leftFlipper).toBe(true);
    expect(h.input.snapshot().nudgeX).toBeGreaterThan(0);

    h.pads.length = 0;
    h.input.update();
    expect(h.input.snapshot().down.leftFlipper).toBe(false);
    expect(h.input.snapshot().nudgeX).toBe(0);
    expect(h.input.triggerValues).toEqual({ leftFlipper: 0, rightFlipper: 0 });
  });

  it('falls back to analog trigger axes on pads without standard trigger buttons', () => {
    const legacy = makePad({
      id: 'Generic USB Joystick',
      buttons: Array.from({ length: 6 }, () => ({ pressed: false, value: 0 })),
      axes: [0, 0, 0.5, 0, 0, -0.1],
    });
    const h = harness();
    h.pads.push(legacy);
    h.input.update();
    // Axis 2 maps to (0.5 + 1) / 2 = 0.75 -> above the 0.525 threshold.
    expect(h.input.snapshot().down.leftFlipper).toBe(true);
    expect(h.input.triggerValues.leftFlipper).toBeCloseTo((0.75 - 0.525) / 0.475, 5);
    expect(h.input.snapshot().down.rightFlipper).toBe(false);
    expect(h.input.triggerValues.rightFlipper).toBe(0);
  });

  it('ignores disconnected pads listed by the browser', () => {
    const h = harness();
    const pad = makePad({ connected: false });
    press(pad, 6, 1);
    h.pads.push(pad);
    h.input.update();
    expect(h.input.snapshot().down.leftFlipper).toBe(false);
    expect(h.input.activeGamepadId).toBeNull();
  });

  it('survives a gamepad source that throws', () => {
    const settings = defaultSettings();
    const input = new InputManager(
      () => settings,
      () => {
        throw new Error('Gamepad API blew up');
      },
    );
    expect(() => input.update()).not.toThrow();
    expect(input.snapshot().down.leftFlipper).toBe(false);
  });
});

describe('gamepad UI navigation', () => {
  it('emits one navigation edge per button press', () => {
    const h = harness(true);
    const pad = h.pad!;
    h.input.setUIMode(true);
    h.input.update();

    press(pad, 13); // D-pad down
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual(['down']);
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual([]);

    release(pad, 13);
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual([]);
    press(pad, 13);
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual(['down']);
    release(pad, 13);
    h.input.update();
  });

  it('maps D-pad directions, A confirm, B back and Start pause', () => {
    const h = harness(true);
    const pad = h.pad!;
    h.input.setUIMode(true);
    h.input.update();
    const taps: [number, string][] = [
      [12, 'up'],
      [14, 'left'],
      [15, 'right'],
      [0, 'confirm'],
      [1, 'back'],
      [9, 'pause'],
    ];
    for (const [button, expected] of taps) {
      press(pad, button);
      h.input.update();
      expect(h.input.drainUiEvents()).toEqual([expected]);
      release(pad, button);
      h.input.update();
    }
  });

  it('does not queue UI actions while gameplay mode is active', () => {
    const h = harness(true);
    const pad = h.pad!;
    h.input.update();
    press(pad, 13);
    press(pad, 0);
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual([]);

    // Switching to UI mode while a button is already held must not fire an edge.
    h.input.setUIMode(true);
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual([]);
  });
});

describe('binding capture', () => {
  it('captures the next keyboard key instead of acting on it', () => {
    const h = harness();
    const captured: CapturedBinding[] = [];
    h.input.setUIMode(true);
    h.input.handleKeyDown('Space'); // held from before capture
    h.input.captureNext((binding) => captured.push(binding));
    expect(h.input.isCapturing).toBe(true);
    h.input.update();
    expect(h.input.snapshot().down.launch).toBe(false);
    expect(h.input.drainUiEvents()).toEqual([]);

    h.input.handleKeyDown('KeyX');
    expect(captured).toEqual([{ type: 'key', code: 'KeyX' }]);
    expect(h.input.isCapturing).toBe(false);

    // The captured key press is consumed, not queued or acting on launch.
    h.input.handleKeyUp('KeyX');
    h.input.update();
    expect(h.input.snapshot().down.launch).toBe(false);
    expect(h.input.drainUiEvents()).toEqual([]);
  });

  it('ignores controller buttons held before capture starts', () => {
    const h = harness(true);
    const pad = h.pad!;
    press(pad, 9); // Start held from before capture
    h.input.update();
    const captured: CapturedBinding[] = [];
    h.input.captureNext((binding) => captured.push(binding));

    h.input.update(); // first frame only snapshots the current buttons
    expect(captured).toEqual([]);
    h.input.update();
    expect(captured).toEqual([]);

    press(pad, 2); // X pressed after capture began
    h.input.update();
    expect(captured).toEqual([{ type: 'button', index: 2 }]);
  });

  it('does not let the still-held captured button fire gameplay or menu edges', () => {
    const h = harness(true);
    const pad = h.pad!;
    h.input.setUIMode(true);
    h.input.update();

    const captured: CapturedBinding[] = [];
    h.input.captureNext((binding) => captured.push(binding));
    h.input.update();
    press(pad, 9); // Capture Start...
    h.input.update();
    expect(captured).toEqual([{ type: 'button', index: 9 }]);
    expect(h.input.drainUiEvents()).toEqual([]);

    // ...Start is still held on the following frames: no phantom pause press.
    h.input.update();
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual([]);
    expect(h.input.snapshot().pressed.pause).toBe(false);
    expect(h.input.snapshot().down.pause).toBe(true);
    expect(h.input.snapshot().down.launch).toBe(false);

    release(pad, 9);
    h.input.update();
    expect(h.input.snapshot().down.pause).toBe(false);
    expect(h.input.snapshot().released.pause).toBe(true);
    expect(h.input.drainUiEvents()).toEqual([]);
  });

  it('does not let a held confirm button replay as menu confirm or launch', () => {
    const h = harness(true);
    const pad = h.pad!;
    h.input.setUIMode(true);
    h.input.update();

    const captured: CapturedBinding[] = [];
    h.input.captureNext((binding) => captured.push(binding));
    h.input.update();
    press(pad, 0); // A button
    h.input.update();
    expect(captured).toEqual([{ type: 'button', index: 0 }]);

    h.input.update();
    expect(h.input.drainUiEvents()).toEqual([]);
    expect(h.input.snapshot().pressed.launch).toBe(false);
    expect(h.input.snapshot().down.launch).toBe(true);

    release(pad, 0);
    h.input.update();
    h.input.update();
    expect(h.input.snapshot().pressed.launch).toBe(false);
    expect(h.input.snapshot().down.launch).toBe(false);
    expect(h.input.drainUiEvents()).toEqual([]);
  });

  it('still reports a fresh press of another button after the capture ends', () => {
    const h = harness(true);
    const pad = h.pad!;
    h.input.setUIMode(true);
    h.input.update();
    const captured: CapturedBinding[] = [];
    h.input.captureNext((binding) => captured.push(binding));
    h.input.update();
    press(pad, 0);
    h.input.update();
    expect(captured).toHaveLength(1);

    // Pressing B (back) afterwards is a genuinely new press.
    press(pad, 1);
    h.input.update();
    expect(h.input.drainUiEvents()).toEqual(['back']);
  });

  it('delivers the captured key immediately without leaving it held', () => {
    const h = harness();
    const captured: CapturedBinding[] = [];
    h.input.captureNext((binding) => captured.push(binding));
    h.input.handleKeyDown('KeyQ');
    expect(captured).toEqual([{ type: 'key', code: 'KeyQ' }]);
    expect(h.input.isCapturing).toBe(false);
    h.input.handleKeyUp('KeyQ');
    h.input.update();
    expect(Object.values(h.input.snapshot().down).every((v) => v === false)).toBe(true);
    expect(Object.values(h.input.snapshot().pressed).every((v) => v === false)).toBe(true);
  });

  it('pauses gameplay handling while waiting for a controller button', () => {
    const h = harness(true);
    const pad = h.pad!;
    // Buttons already down when capture begins are baselined, not captured...
    press(pad, 6, 1);
    h.input.captureNext(() => undefined);
    h.input.update();
    h.input.update();
    expect(h.input.isCapturing).toBe(true);
    // ...and neither they nor the keyboard leak into gameplay while capturing.
    expect(h.input.snapshot().down.leftFlipper).toBe(false);
    expect(h.input.snapshot().pressed.leftFlipper).toBe(false);
    expect(h.input.snapshot().nudgeX).toBe(0);
    // A new button press ends the capture.
    press(pad, 2, 1);
    h.input.update();
    expect(h.input.isCapturing).toBe(false);
  });

  it('can be cancelled', () => {
    const h = harness();
    const captured: CapturedBinding[] = [];
    h.input.captureNext((binding) => captured.push(binding));
    h.input.cancelCapture();
    expect(h.input.isCapturing).toBe(false);
    h.input.handleKeyDown('Space');
    h.input.handleKeyUp('Space');
    h.input.update();
    expect(captured).toEqual([]);
    expect(h.input.snapshot().pressed.launch).toBe(true);
  });
});

describe('controller connection handling', () => {
  it('reports connect and disconnect transitions once', () => {
    const h = harness();
    h.input.update();
    expect(h.input.drainStatusEvents()).toEqual([]);
    expect(h.input.activeGamepadId).toBeNull();
    expect(h.input.activeControllerName).toBeNull();

    const pad = makePad();
    h.pads.push(pad);
    h.input.update();
    expect(h.input.drainStatusEvents()).toEqual([{ type: 'gamepad-connected', id: pad.id }]);
    expect(h.input.activeGamepadId).toBe(pad.id);
    expect(h.input.activeControllerName).toBe('Xbox Controller');
    expect(h.input.drainStatusEvents()).toEqual([]);

    h.pads.length = 0;
    h.input.update();
    expect(h.input.drainStatusEvents()).toEqual([{ type: 'gamepad-disconnected', id: pad.id }]);
    expect(h.input.activeControllerName).toBeNull();
    h.input.update();
    expect(h.input.drainStatusEvents()).toEqual([]);
  });

  it('selects the first connected controller and ignores empty slots', () => {
    const h = harness();
    const second = makePad({ id: 'DualSense Wireless Controller', index: 1 });
    h.pads.push(null, makePad({ connected: false }), second);
    h.input.update();
    expect(h.input.activeGamepadId).toBe('DualSense Wireless Controller');
    expect(h.input.activeControllerName).toBe('PlayStation DualSense');
    expect(h.input.drainStatusEvents()).toEqual([
      { type: 'gamepad-connected', id: 'DualSense Wireless Controller' },
    ]);
  });
});

describe('gamepadDisplayName', () => {
  it('recognises common controller families', () => {
    expect(gamepadDisplayName('Xbox Wireless Controller (STANDARD GAMEPAD)')).toBe(
      'Xbox Controller',
    );
    expect(gamepadDisplayName('XInput STANDARD GAMEPAD')).toBe('Xbox Controller');
    expect(gamepadDisplayName('DualSense Wireless Controller')).toBe('PlayStation DualSense');
    expect(gamepadDisplayName('DualShock 4 USB Wireless Adapter')).toBe('PlayStation Controller');
    expect(gamepadDisplayName('Sony PLAYSTATION(R)3 Controller')).toBe('PlayStation Controller');
    expect(gamepadDisplayName('Pro Controller (Nintendo Switch)')).toBe(
      'Nintendo / Switch Controller',
    );
    expect(gamepadDisplayName('Joy-Con (L)')).toBe('Nintendo / Switch Controller');
    expect(gamepadDisplayName('8BitDo Pro 2')).toBe('8BitDo Controller');
    expect(gamepadDisplayName('Logitech F310 Gamepad')).toBe('Logitech Controller');
  });

  it('cleans up unknown controller names and bounds their length', () => {
    expect(gamepadDisplayName('Acme Throttle (Vendor: 1234) Pro')).toBe('Acme Throttle Pro');
    expect(gamepadDisplayName('')).toBe('Standard Gamepad');
    expect(gamepadDisplayName('   (weird)   ')).toBe('Standard Gamepad');
    expect(gamepadDisplayName('X'.repeat(80))).toHaveLength(42);
  });
});
