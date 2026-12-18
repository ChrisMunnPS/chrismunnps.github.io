import { describe, expect, it } from 'vitest';
import { FixedStepClock } from '../src/core/FixedStepClock';
import {
  clamp,
  createRng,
  damp,
  distance,
  hypot,
  lerp,
  normalizeAngle,
  padScore,
  sign,
  TAU,
} from '../src/core/math';
import { samplePath } from '../src/game/path';

describe('math helpers', () => {
  it('clamps, lerps and interpolates', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
    expect(lerp(10, 20, 0.25)).toBe(12.5);
    expect(sign(-3)).toBe(-1);
    expect(sign(0)).toBe(0);
    expect(sign(3)).toBe(1);
    expect(hypot(3, 4)).toBe(5);
    expect(distance(0, 0, 3, 4)).toBe(5);
  });

  it('smooths exponentially independent of frame slicing', () => {
    const once = damp(0, 1, 6, 1 / 60);
    expect(once).toBeGreaterThan(0);
    expect(once).toBeLessThan(1);
    let stepped = 0;
    for (let i = 0; i < 60; i += 1) stepped = damp(stepped, 1, 6, 1 / 60);
    let single = 0;
    single = damp(single, 1, 6, 1);
    expect(stepped).toBeCloseTo(single, 8);
    expect(stepped).toBeLessThan(1);
  });

  it('normalizes angles into (-PI, PI]', () => {
    expect(normalizeAngle(0)).toBe(0);
    expect(normalizeAngle(TAU + 0.5)).toBeCloseTo(0.5);
    expect(normalizeAngle(-TAU - 0.5)).toBeCloseTo(-0.5);
    expect(normalizeAngle(Math.PI)).toBeCloseTo(Math.PI);
    expect(normalizeAngle(3 * Math.PI)).toBeCloseTo(Math.PI);
  });

  it('formats scores with thousands separators', () => {
    expect(padScore(0)).toBe('0');
    expect(padScore(999)).toBe('999');
    expect(padScore(1000)).toBe('1,000');
    expect(padScore(1234567.9)).toBe('1,234,567');
    expect(padScore(-50)).toBe('0');
  });

  it('produces deterministic pseudo-random sequences per seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    const c = createRng(43);
    const seqA = Array.from({ length: 8 }, () => a());
    const seqB = Array.from({ length: 8 }, () => b());
    expect(seqA).toEqual(seqB);
    for (const value of seqA) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
    expect(seqA).not.toEqual(Array.from({ length: 8 }, () => c()));
  });
});

describe('FixedStepClock', () => {
  it('returns zero steps while stopped and after start()', () => {
    const clock = new FixedStepClock(1 / 60);
    expect(clock.tick(1000)).toBe(0);
    clock.start(1000);
    expect(clock.tick(1000)).toBe(0);
    clock.stop();
    expect(clock.tick(2000)).toBe(0);
  });

  it('accumulates elapsed time into fixed steps', () => {
    // Step of 1/64 s = 15.625 ms keeps every timestamp exactly representable.
    const clock = new FixedStepClock(1 / 64);
    const ms = 15.625;
    clock.start(0);
    expect(clock.tick(ms)).toBe(1);
    expect(clock.tick(ms * 2)).toBe(1);
    // Half a step does nothing yet, the next half completes a step.
    expect(clock.tick(ms * 2 + ms / 2)).toBe(0);
    expect(clock.tick(ms * 3)).toBe(1);
  });

  it('caps the steps per frame to avoid the spiral of death', () => {
    const clock = new FixedStepClock(1 / 240, 16);
    clock.start(0);
    // A 250 ms frame is clamped to 16 steps (240 Hz * 0.25 = 60 would be uncapped).
    expect(clock.tick(250)).toBe(16);
    expect(clock.alpha).toBeLessThan(1);
    // Afterwards the leftover is bounded, so the next normal frame stays small.
    expect(clock.tick(250 + 1000 / 60)).toBeLessThanOrEqual(16);
  });

  it('ignores negative time deltas', () => {
    const clock = new FixedStepClock(1 / 64);
    clock.start(5000);
    expect(clock.tick(4000)).toBe(0);
    // The clock resynchronises to the earlier timestamp rather than banking time.
    expect(clock.tick(4000 + 15.625)).toBe(1);
  });

  it('exposes the interpolation alpha in [0, 1)', () => {
    const clock = new FixedStepClock(1 / 100);
    clock.start(0);
    expect(clock.tick(5)).toBe(0);
    expect(clock.alpha).toBeCloseTo(0.5);
    expect(clock.tick(10)).toBe(1);
    expect(clock.alpha).toBeCloseTo(0);
  });
});

describe('spline sampling', () => {
  const points = [
    { x: 0, y: 0 },
    { x: 50, y: 100 },
    { x: 150, y: 120 },
  ];

  it('starts and ends on the supplied endpoints', () => {
    expect(samplePath(points, 0)).toEqual({ x: 0, y: 0 });
    expect(samplePath(points, 1)).toEqual({ x: 150, y: 120 });
  });

  it('clamps out-of-range parameters and handles tiny inputs', () => {
    expect(samplePath(points, -2)).toEqual({ x: 0, y: 0 });
    expect(samplePath(points, 5)).toEqual({ x: 150, y: 120 });
    expect(samplePath([], 0.5)).toEqual({ x: 0, y: 0 });
    expect(samplePath([{ x: 7, y: 9 }], 0.5)).toEqual({ x: 7, y: 9 });
  });

  it('passes through the interior control point at the midpoint', () => {
    const mid = samplePath(points, 0.5);
    expect(mid.x).toBeCloseTo(50, 1);
    expect(mid.y).toBeCloseTo(100, 1);
  });
});
