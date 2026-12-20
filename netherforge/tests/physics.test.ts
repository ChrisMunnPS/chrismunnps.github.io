import { describe, expect, it } from 'vitest';
import { TableRuntime } from '../src/game/TableRuntime';
import { BONUS_TABLE } from '../src/game/tables/bonusTable';
import { MAIN_TABLE } from '../src/game/tables/mainTable';
import { Ball } from '../src/physics/Ball';
import { makeCircle, makeSegment } from '../src/physics/colliders';
import { Flipper, Rotor } from '../src/physics/Flipper';
import { World, type WorldConfig } from '../src/physics/World';

const STEP = 1 / 240;

function makeWorld(overrides: Partial<WorldConfig> = {}): World {
  return new World({
    width: 480,
    height: 1800,
    drainY: 1792,
    gravity: 1450,
    colliders: [],
    flippers: [],
    rotors: [],
    ...overrides,
  });
}

function run(world: World, balls: Ball[], seconds: number, onStep?: () => void): void {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(balls, STEP);
    onStep?.();
  }
}

describe('World integration', () => {
  it('applies gravity and air drag then drains below the line', () => {
    const world = makeWorld({ drainY: 500 });
    const ball = new Ball(1, 240, 100);
    world.step([ball], STEP);
    expect(ball.vy).toBeGreaterThan(0);
    expect(ball.y).toBeGreaterThan(100);
    const expectedVy = 1450 * STEP * Math.exp(-0.04 * STEP);
    expect(ball.vy).toBeCloseTo(expectedVy, 4);

    let drainedAt = -1;
    for (let i = 0; i < 240 && drainedAt < 0; i += 1) {
      world.step([ball], STEP);
      const events = world.drainEvents();
      if (events.some((e) => e.type === 'drain' && e.ballId === 1)) drainedAt = i;
    }
    expect(drainedAt).toBeGreaterThan(0);
    expect(ball.drained).toBe(true);
    // Draining is reported exactly once.
    world.step([ball], STEP);
    expect(world.drainEvents()).toHaveLength(0);
  });

  it('drains balls that leave the arena sideways or out of the top', () => {
    const world = makeWorld();
    const left = new Ball(1, -45, 900);
    const top = new Ball(2, 240, -150);
    const right = new Ball(3, 525, 900);
    world.step([left, top, right], STEP);
    const drains = world.drainEvents().filter((e) => e.type === 'drain');
    expect(drains.map((e) => (e.type === 'drain' ? e.ballId : 0)).sort()).toEqual([1, 2, 3]);
  });

  it('ignores non-positive timesteps', () => {
    const world = makeWorld();
    const ball = new Ball(1, 240, 100);
    world.step([ball], 0);
    world.step([ball], -1);
    expect(ball.y).toBe(100);
    expect(ball.vy).toBe(0);
  });

  it('does not simulate balls that are held or on a ramp', () => {
    const world = makeWorld();
    const held = new Ball(1, 240, 100);
    held.state = 'held';
    const ramp = new Ball(2, 240, 100);
    ramp.state = 'ramp';
    const free = new Ball(3, 240, 100);
    run(world, [held, ramp, free], 0.1);
    expect(held.y).toBe(100);
    expect(ramp.y).toBe(100);
    expect(free.y).toBeGreaterThan(100);
  });
});

describe('wall collisions and anti-tunnelling', () => {
  it('bounces a fast ball off a wall without passing through it', () => {
    const wall = makeSegment({ id: 'wall', ax: 200, ay: 0, bx: 200, by: 500, restitution: 0.8 });
    const world = makeWorld({ gravity: 0, colliders: [wall] });
    const ball = new Ball(1, 180, 250);
    ball.vx = 2700;
    let maxX = ball.x;
    let bounced = false;
    run(world, [ball], 0.25, () => {
      if (ball.x > maxX) maxX = ball.x;
      if (ball.vx < 0) bounced = true;
    });
    expect(bounced).toBe(true);
    // Never penetrates more than floating point noise: centre stays at or left of 190.
    expect(maxX).toBeLessThanOrEqual(200 - ball.radius + 1e-6);
    expect(ball.vx).toBeLessThan(0);
    // Reflected with meaningful energy and still inside the arena.
    expect(ball.vx).toBeLessThan(-1500);
    expect(ball.x).toBeLessThan(190);
  });

  it('cancels inward velocity and reports wall-impact events for solid walls', () => {
    const wall = makeSegment({ id: 'wall', ax: 200, ay: 0, bx: 200, by: 500, restitution: 0.5 });
    const world = makeWorld({ gravity: 0, colliders: [wall] });
    const ball = new Ball(1, 185, 250);
    ball.vx = 1200;
    let impacts = 0;
    run(world, [ball], 0.2, () => {
      impacts += world.drainEvents().filter((e) => e.type === 'wall-impact').length;
    });
    expect(impacts).toBeGreaterThanOrEqual(1);
    expect(ball.x).toBeLessThanOrEqual(190 + 1e-6);
  });

  it('ignores disabled colliders', () => {
    const wall = makeSegment({ id: 'wall', ax: 200, ay: 0, bx: 200, by: 500, restitution: 0.8 });
    wall.enabled = false;
    const world = makeWorld({ gravity: 0, colliders: [wall], drainY: 1800 });
    const ball = new Ball(1, 180, 250);
    ball.vx = 600;
    run(world, [ball], 0.1);
    expect(ball.x).toBeGreaterThan(230);
    expect(ball.vx).toBeGreaterThan(0);
    expect(world.drainEvents()).toHaveLength(0);
  });
});

describe('bumpers, slings and posts', () => {
  it('kicks a ball away from bumpers and respects the hit cooldown', () => {
    const bumper = makeCircle({
      id: 'bumper',
      x: 240,
      y: 300,
      r: 20,
      kind: 'bumper',
      kick: 300,
      restitution: 0.4,
      friction: 0,
    });
    const world = makeWorld({ gravity: 0, colliders: [bumper] });
    const ball = new Ball(1, 240, 270);
    ball.vy = 200;

    run(world, [ball], 0.03);
    const events = world.drainEvents();
    const hits = events.filter((e) => e.type === 'hit');
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ kind: 'bumper', colliderId: 'bumper', ballId: 1 });
    expect(ball.vy).toBeLessThan(-350);
    expect(ball.y).toBeLessThanOrEqual(270);

    // While cooling down, the same collider still resolves physically but does not score.
    bumper.cooldown = 0.09;
    ball.x = 240;
    ball.y = 268;
    ball.vx = 0;
    ball.vy = 300;
    world.step([ball], STEP);
    world.step([ball], STEP);
    expect(world.drainEvents().filter((e) => e.type === 'hit')).toHaveLength(0);

    // After the cooldown expires the next contact scores again.
    bumper.cooldown = 0;
    ball.x = 240;
    ball.y = 268;
    ball.vx = 0;
    ball.vy = 300;
    run(world, [ball], 0.03);
    expect(world.drainEvents().filter((e) => e.type === 'hit')).toHaveLength(1);
  });

  it('slingshots kick harder than a plain bounce', () => {
    const sling = makeSegment({
      id: 'sling',
      ax: 100,
      ay: 400,
      bx: 300,
      by: 400,
      kind: 'sling',
      restitution: 0.42,
      friction: 0.03,
      kick: 430,
    });
    const world = makeWorld({ gravity: 0, colliders: [sling] });
    const ball = new Ball(1, 200, 380);
    ball.vy = 120;
    let hit = false;
    run(world, [ball], 0.2, () => {
      if (world.drainEvents().some((e) => e.type === 'hit' && e.kind === 'sling')) hit = true;
    });
    expect(hit).toBe(true);
    // Reflected upward plus the 430 kick.
    expect(ball.vy).toBeLessThan(-450);
    expect(ball.y).toBeLessThan(390);
  });

  it('never emits hit events for posts and walls', () => {
    const post = makeCircle({ id: 'post', x: 240, y: 300, r: 14, kind: 'post', restitution: 0.7 });
    const wall = makeSegment({ id: 'wall', ax: 100, ay: 200, bx: 100, by: 500, restitution: 0.6 });
    const world = makeWorld({ gravity: 0, colliders: [post, wall] });
    const ball = new Ball(1, 240, 270);
    ball.vy = 200;
    run(world, [ball], 0.1);
    expect(world.drainEvents().filter((e) => e.type === 'hit')).toHaveLength(0);
    ball.x = 115;
    ball.y = 350;
    ball.vx = -300;
    ball.vy = 0;
    run(world, [ball], 0.1);
    expect(ball.vx).toBeGreaterThan(0);
    expect(world.drainEvents().filter((e) => e.type === 'hit')).toHaveLength(0);
  });

  it('keeps high-speed contact finite and inside the circle radius', () => {
    const bumper = makeCircle({
      id: 'bumper',
      x: 240,
      y: 300,
      r: 20,
      kind: 'bumper',
      kick: 305,
      restitution: 0.42,
    });
    const world = makeWorld({ gravity: 0, colliders: [bumper] });
    const ball = new Ball(1, 240, 330);
    ball.vy = -900;
    run(world, [ball], 0.05);
    expect(Number.isFinite(ball.x)).toBe(true);
    expect(Number.isFinite(ball.y)).toBe(true);
    expect(Math.hypot(ball.x - 240, ball.y - 300)).toBeGreaterThanOrEqual(29.9);
  });
});

describe('ball-to-ball collisions', () => {
  it('resolves overlapping balls symmetrically and exchanges momentum', () => {
    const world = makeWorld({ gravity: 0 });
    const a = new Ball(1, 200, 300);
    const b = new Ball(2, 220, 300);
    a.vx = 300;
    b.vx = -300;
    const balls = [a, b];
    for (let i = 0; i < 10; i += 1) world.step(balls, STEP);
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    expect(dist).toBeGreaterThanOrEqual(20 - 1e-6);
    expect(a.vx).toBeLessThan(0);
    expect(b.vx).toBeGreaterThan(0);
    expect(Math.abs(a.vx + b.vx)).toBeLessThan(1e-6);
  });

  it('separates exactly coincident balls without producing NaN', () => {
    const world = makeWorld({ gravity: 0 });
    const a = new Ball(1, 240, 300);
    const b = new Ball(2, 240, 300);
    a.vy = 80;
    b.vy = -80;
    const balls = [a, b];
    world.step(balls, STEP);
    expect(Number.isFinite(a.x)).toBe(true);
    expect(Number.isFinite(b.x)).toBe(true);
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeGreaterThanOrEqual(20 - 1e-6);
  });

  it('ignores balls that are not free', () => {
    const world = makeWorld({ gravity: 0 });
    const a = new Ball(1, 200, 300);
    const b = new Ball(2, 205, 300);
    b.state = 'held';
    a.vx = 100;
    world.step([a, b], STEP);
    expect(b.x).toBe(205);
    expect(b.y).toBe(300);
    expect(a.vx).toBeGreaterThan(90);
  });
});

describe('Flippers', () => {
  const leftInit = {
    id: 'flipper-left',
    side: 'left' as const,
    pivotX: 140,
    pivotY: 1680,
    length: 82,
    radius: 9,
    restAngle: 0.64,
    activeAngle: -0.42,
    angularSpeed: 23,
    restitution: 0.36,
  };

  it('rotates toward the active angle at its angular speed and returns to rest', () => {
    const flipper = new Flipper(leftInit);
    expect(flipper.isMoving).toBe(false);
    expect(flipper.tipX).toBeCloseTo(140 + 82 * Math.cos(0.64));
    expect(flipper.tipY).toBeCloseTo(1680 + 82 * Math.sin(0.64));

    flipper.setPressed(true);
    flipper.update(1 / 100);
    expect(flipper.angle).toBeCloseTo(0.64 - 0.23);
    expect(flipper.angularVelocity).toBeCloseTo(-23);
    expect(flipper.isMoving).toBe(true);

    // Sweeps the full travel in ~46 ms and then holds at the active angle.
    for (let i = 0; i < 20; i += 1) flipper.update(1 / 240);
    expect(flipper.angle).toBeCloseTo(-0.42, 1);
    expect(flipper.angle).toBeGreaterThanOrEqual(-0.42);
    flipper.update(0.1);
    expect(flipper.angle).toBeCloseTo(-0.42);

    flipper.setPressed(false);
    for (let i = 0; i < 40; i += 1) flipper.update(1 / 240);
    expect(flipper.angle).toBeCloseTo(0.64, 1);
    flipper.update(0.1);
    expect(flipper.angle).toBeCloseTo(0.64);
    expect(flipper.angularVelocity).toBe(0);
  });

  it('launches a ball resting on the raised bat with a strong upward impulse', () => {
    const flipper = new Flipper(leftInit);
    const world = makeWorld({ gravity: 1450, flippers: [flipper] });
    const midX = 140 + Math.cos(0.64) * 41;
    const midY = 1680 + Math.sin(0.64) * 41;
    // Sit the ball on the upper side of the resting bat (just overlapping).
    const ball = new Ball(1, midX + 19 * Math.sin(0.64), midY - 19 * Math.cos(0.64));
    ball.x += 0.1;
    run(world, [ball], 0.02);
    expect(ball.touchingFlipper).toBe(true);

    flipper.setPressed(true);
    let minVy = 0;
    let minY = ball.y;
    run(world, [ball], 0.2, () => {
      if (ball.vy < minVy) minVy = ball.vy;
      if (ball.y < minY) minY = ball.y;
    });
    expect(minVy).toBeLessThan(-400);
    expect(ball.y).toBeLessThan(minY + 0.001);
    expect(minY).toBeLessThan(midY - 30);
  });

  it('treats resting flipper contact as dead so balls do not ping-pong forever', () => {
    const flipper = new Flipper(leftInit);
    const world = makeWorld({ gravity: 1450, flippers: [flipper] });
    const midX = 140 + Math.cos(0.64) * 41;
    const midY = 1680 + Math.sin(0.64) * 41;
    const ball = new Ball(1, midX + 16 * Math.sin(0.64), midY - 16 * Math.cos(0.64));
    let minVy = 0;
    run(world, [ball], 2.0, () => {
      if (ball.vy < minVy) minVy = ball.vy;
    });
    // No energetic bounce off a motionless bat: any upward rebound is tiny.
    expect(minVy).toBeGreaterThan(-160);
  });

  it('reports flipper contacts above the noise threshold as hit events', () => {
    const flipper = new Flipper({ ...leftInit, angularSpeed: 46 });
    const world = makeWorld({ gravity: 0, flippers: [flipper] });
    const midX = 140 + Math.cos(0.64) * 60;
    const midY = 1680 + Math.sin(0.64) * 60;
    const ball = new Ball(1, midX + 18 * Math.sin(0.64), midY - 18 * Math.cos(0.64));
    flipper.setPressed(true);
    world.step([ball], STEP);
    const hits = world.drainEvents().filter((e) => e.type === 'hit' && e.kind === 'flipper');
    expect(hits.length).toBe(1);
    expect(ball.touchingFlipper).toBe(true);
    expect(flipper.touchedBall).toBe(true);
  });
});

describe('rotors', () => {
  it('rotates, scores hits with a cooldown and scales with difficulty', () => {
    const rotor = new Rotor({
      id: 'rotor',
      x: 240,
      y: 300,
      armLength: 68,
      armRadius: 8,
      angularSpeed: 0.5,
      arms: 1,
    });
    const world = makeWorld({ gravity: 0, rotors: [rotor] });
    // Rotor arm points along +x: ball approaching from above near the middle of the arm.
    const ball = new Ball(1, 280, 276);
    ball.vy = 200;
    let hits = 0;
    run(world, [ball], 0.1, () => {
      hits += world.drainEvents().filter((e) => e.type === 'hit' && e.kind === 'rotor').length;
    });
    expect(hits).toBe(1);
    expect(ball.vy).toBeLessThan(0);
    expect(rotor.angle).toBeGreaterThan(0);
    expect(rotor.flash).toBeGreaterThan(0);

    rotor.setDifficulty(1.24);
    expect(rotor.angularSpeed).toBeCloseTo(0.62);
  });
});

describe('anti-stall physics regressions', () => {
  interface MainRun {
    drainedAt: number;
    counts: Record<string, number>;
    hits: number;
  }

  /** Runs a ball on the real main table, disabling scored bank targets like the session does. */
  function runTable(
    x: number,
    y: number,
    vx: number,
    vy: number,
    seconds: number,
    ballId = 1,
  ): MainRun {
    const table = new TableRuntime(MAIN_TABLE);
    table.reset();
    table.addBall(ballId, x, y, vx, vy);
    const counts: Record<string, number> = {};
    let hits = 0;
    for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
      table.world.step(table.balls, STEP);
      for (const ev of table.world.drainEvents()) {
        if (ev.type === 'hit' && ev.kind !== 'flipper') {
          hits += 1;
          counts[ev.colliderId] = (counts[ev.colliderId] ?? 0) + 1;
          if (ev.kind === 'target') {
            const col = table.targetCollider(ev.colliderId);
            if (col) col.enabled = false;
          }
        }
        if (ev.type === 'drain') return { drainedAt: i * STEP, counts, hits };
      }
    }
    return { drainedAt: -1, counts, hits };
  }

  it('walks a ball off every Pyre bumper crown and drains it instead of teetering', () => {
    const pyre = MAIN_TABLE.bumpers.filter((b) => b.id.startsWith('bumper-low'));
    expect(pyre).toHaveLength(3);
    for (const bumper of pyre) {
      // Ball ids alternate the centre-column bias direction.
      for (const ballId of [1, 2]) {
        const run = runTable(bumper.x, bumper.y - bumper.r - 10, 0, 0, 6, ballId);
        const label = `${bumper.id} ball ${ballId}`;
        expect(run.drainedAt, `${label} should drain`).toBeGreaterThanOrEqual(0);
        expect(run.drainedAt, `${label} drain time`).toBeLessThan(6);
        expect(run.counts[bumper.id] ?? 0, `${label} crown volleys`).toBeLessThanOrEqual(3);
      }
    }
  });

  it('drains real-table sling ping-pong starts instead of cycling forever', () => {
    const cases = [
      { label: 'cross-table sling volley', x: 227, y: 1550, vx: 300, vy: -80, limit: 5 },
      { label: 'left sling pocket', x: 40, y: 900, vx: 60, vy: 0, limit: 5 },
      { label: 'right sling pocket', x: 380, y: 1545, vx: -150, vy: 0, limit: 5 },
    ];
    for (const c of cases) {
      const run = runTable(c.x, c.y, c.vx, c.vy, 10);
      const slingHits = Object.entries(run.counts)
        .filter(([id]) => id.startsWith('sling-'))
        .reduce((sum, [, n]) => sum + n, 0);
      expect(run.drainedAt, `${c.label} should drain`).toBeGreaterThanOrEqual(0);
      expect(run.drainedAt, `${c.label} drain time`).toBeLessThan(c.limit);
      expect(slingHits, `${c.label} sling contacts`).toBeLessThanOrEqual(10);
    }
  });

  function runBonus(
    x: number,
    y: number,
    vx: number,
    vy: number,
    flipperPulseAt?: number,
    seconds = 7,
  ): { drainedAt: number; x: number; y: number; minY: number; touched: boolean } {
    const table = new TableRuntime(BONUS_TABLE);
    table.reset();
    const ball = table.addBall(1, x, y, vx, vy);
    let minY = y;
    let touched = false;
    for (let i = 0; i < Math.round(seconds / STEP); i += 1) {
      if (flipperPulseAt !== undefined) {
        const t = i * STEP;
        table.setFlippers('left', t >= flipperPulseAt && t < flipperPulseAt + 0.25);
      }
      table.world.step(table.balls, STEP);
      minY = Math.min(minY, ball.y);
      if (ball.touchingFlipper) touched = true;
      for (const ev of table.world.drainEvents()) {
        if (ev.type === 'drain') {
          return { drainedAt: i * STEP, x: ball.x, y: ball.y, minY, touched };
        }
      }
    }
    return { drainedAt: -1, x: ball.x, y: ball.y, minY, touched };
  }

  it('drains Null Vault outlane balls instead of trapping them behind the flippers', () => {
    const leftStarts: [number, number, number, number][] = [
      [30, 640, 80, 30],
      [45, 600, 40, 60],
    ];
    for (const x of [36, 52, 68, 84, 100, 116]) {
      for (const y of [620, 640, 660, 680, 700]) leftStarts.push([x, y, 0, 0]);
    }
    for (const [x, y, vx, vy] of leftStarts) {
      for (const [label, mirrored] of [
        ['left', false],
        ['right', true],
      ] as const) {
        const sx = mirrored ? BONUS_TABLE.width - x : x;
        const svx = mirrored ? -vx : vx;
        const run = runBonus(sx, y, svx, vy);
        const tag = `${label} outlane start ${x},${y}`;
        expect(run.drainedAt, `${tag} should drain`).toBeGreaterThanOrEqual(0);
        expect(run.drainedAt, `${tag} drain time`).toBeLessThan(5);
      }
    }
  });

  it('can flip a Null Vault ball resting on the lowered flipper', () => {
    const run = runBonus(196, 725, 0, 0, 0.3, 2);
    expect(run.touched, 'ball should settle on the left flipper').toBe(true);
    expect(run.minY, 'flipper should launch the ball upward').toBeLessThan(600);
  });

  it('fatigues rapid sling volleys after four kicks so a trapped ball settles', () => {
    const mkSling = (id: string, x: number) =>
      makeSegment({
        id,
        ax: x,
        ay: 100,
        bx: x,
        by: 400,
        kind: 'sling',
        restitution: 0.42,
        friction: 0.03,
        kick: 430,
      });
    const world = makeWorld({
      gravity: 0,
      drainY: 790,
      colliders: [mkSling('sling-a', 100), mkSling('sling-b', 220)],
    });
    const ball = new Ball(1, 150, 250);
    ball.vx = 300;
    const speedAfterHit: number[] = [];
    for (let i = 0; i < 240 * 4; i += 1) {
      world.step([ball], STEP);
      for (const ev of world.drainEvents()) {
        if (ev.type === 'hit' && ev.kind === 'sling') speedAfterHit.push(Math.abs(ball.vx));
      }
    }
    // Four driven volleys build speed; the fifth is fatigue-limited and the rest coast dead.
    expect(speedAfterHit.length).toBeGreaterThanOrEqual(5);
    expect(speedAfterHit.length).toBeLessThanOrEqual(8);
    expect(speedAfterHit[3]!).toBeGreaterThan(600);
    expect(speedAfterHit[4]!).toBeLessThan(200);
    expect(Math.abs(ball.vx)).toBeLessThan(40);
  });
});
