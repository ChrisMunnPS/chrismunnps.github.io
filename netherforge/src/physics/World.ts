import { TAU, clamp, hypot } from '../core/math';
import type { Ball } from './Ball';
import type { CircleCollider, Collider, ColliderKind, SegmentCollider } from './colliders';
import type { Flipper, Rotor } from './Flipper';

export type PhysicsHitKind =
  'wall' | 'sling' | 'bumper' | 'target' | 'post' | 'boss' | 'flipper' | 'rotor';

export interface PhysicsHitEvent {
  type: 'hit';
  colliderId: string;
  kind: PhysicsHitKind;
  x: number;
  y: number;
  speed: number;
  ballId: number;
}

export interface PhysicsDrainEvent {
  type: 'drain';
  ballId: number;
  x: number;
  y: number;
}

export interface PhysicsWallEvent {
  type: 'wall-impact';
  x: number;
  y: number;
  speed: number;
  ballId: number;
}

export type PhysicsEvent = PhysicsHitEvent | PhysicsDrainEvent | PhysicsWallEvent;

export interface WorldConfig {
  width: number;
  height: number;
  drainY: number;
  gravity: number;
  colliders: Collider[];
  flippers: Flipper[];
  rotors: Rotor[];
}

interface CapsuleContact {
  nx: number;
  ny: number;
  /** Relative normal speed (negative while approaching). */
  vn: number;
  x: number;
  y: number;
}

interface AngularArm {
  pivotX: number;
  pivotY: number;
  omega: number;
}

const MAX_SPEED = 2700;
const AIR_DRAG_PER_SECOND = 0.04;
const ROTOR_RESTITUTION = 0.58;
const ROTOR_KICK = 70;
/** A sling may volley a ball back and forth this many times before it goes dead. */
const MAX_SLING_VOLLEY = 4;
const SLING_VOLLEY_WINDOW = 1.25;
const FATIGUED_SLING_RESTITUTION = 0.14;
/** Sideways nudge for near-vertical bumper contacts so a ball cannot teeter on top forever. */
const BUMPER_TOP_BIAS = 48;

/** Interval between gameplay triggers for each special collider kind. */
function hitInterval(kind: ColliderKind | 'rotor'): number {
  switch (kind) {
    case 'bumper':
      return 0.09;
    case 'sling':
      return 0.09;
    case 'target':
      return 0.12;
    case 'boss':
      return 0.15;
    case 'rotor':
      return 0.14;
    default:
      return 0.1;
  }
}

/**
 * Custom fixed-step pinball physics world.
 *
 * Design goals:
 *  - No tunnelling: the simulation runs at 240 Hz and clamps ball speed so a
 *    ball moves less than its radius per step. Collision shapes are thick
 *    (balls, capsules, circles) or lines with position correction every step.
 *  - Deterministic: no randomness inside the physics step.
 *  - Arcade feel: energetic restitution, injectors on bumpers/slingshots and
 *    kinematic flipper contact transfer.
 */
export class World {
  readonly width: number;
  readonly height: number;
  readonly drainY: number;
  readonly gravity: number;
  readonly colliders: Collider[];
  readonly flippers: Flipper[];
  readonly rotors: Rotor[];

  readonly events: PhysicsEvent[] = [];
  private readonly rotorCooldowns = new Map<string, number>();
  /** Tracks rapid back-and-forth sling volleys for each ball. */
  private readonly slingChains = new Map<Ball, { streak: number; timer: number }>();
  private wallEventCooldown = 0;

  constructor(config: WorldConfig) {
    this.width = config.width;
    this.height = config.height;
    this.drainY = config.drainY;
    this.gravity = config.gravity;
    this.colliders = config.colliders;
    this.flippers = config.flippers;
    this.rotors = config.rotors;
    for (const rotor of this.rotors) {
      for (let arm = 0; arm < rotor.arms; arm += 1) {
        this.rotorCooldowns.set(`${rotor.id}#${arm}`, 0);
      }
    }
  }

  drainEvents(): PhysicsEvent[] {
    if (this.events.length === 0) return [];
    const out = this.events.slice();
    this.events.length = 0;
    return out;
  }

  step(balls: Ball[], dt: number): void {
    if (dt <= 0) return;
    this.updateMechanisms(dt);

    for (const ball of balls) {
      if (ball.drained) continue;
      ball.angle = (ball.angle + ball.spin * dt) % TAU;
      ball.spin *= Math.exp(-0.2 * dt);
      if (ball.state !== 'free') {
        ball.touchingFlipper = false;
        continue;
      }
      this.stepBall(ball, dt);
    }

    this.resolveBallCollisions(balls);

    for (const ball of balls) {
      if (ball.drained) continue;
      if (ball.state !== 'free') continue;
      if (ball.y > this.drainY || ball.x < -40 || ball.x > this.width + 40 || ball.y < -140) {
        ball.drained = true;
        ball.state = 'free';
        this.events.push({ type: 'drain', ballId: ball.id, x: ball.x, y: ball.y });
      }
    }
  }

  private updateMechanisms(dt: number): void {
    if (this.wallEventCooldown > 0)
      this.wallEventCooldown = Math.max(0, this.wallEventCooldown - dt);
    for (const collider of this.colliders) {
      if (collider.cooldown > 0) collider.cooldown = Math.max(0, collider.cooldown - dt);
      if (collider.flash > 0) collider.flash = Math.max(0, collider.flash - dt * 4);
    }
    for (const flipper of this.flippers) flipper.update(dt);
    for (const rotor of this.rotors) rotor.update(dt);
    for (const [key, cd] of this.rotorCooldowns) {
      if (cd > 0) this.rotorCooldowns.set(key, Math.max(0, cd - dt));
    }
    for (const [ball, chain] of this.slingChains) {
      chain.timer -= dt;
      if (chain.timer <= 0 || ball.drained) this.slingChains.delete(ball);
    }
  }

  private stepBall(ball: Ball, dt: number): void {
    ball.touchingFlipper = false;
    ball.prevX = ball.x;
    ball.prevY = ball.y;

    ball.vy += this.gravity * dt;
    const drag = Math.exp(-AIR_DRAG_PER_SECOND * dt);
    ball.vx *= drag;
    ball.vy *= drag;

    const speed = hypot(ball.vx, ball.vy);
    if (speed > MAX_SPEED) {
      const s = MAX_SPEED / speed;
      ball.vx *= s;
      ball.vy *= s;
    }

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    for (const collider of this.colliders) {
      if (!collider.enabled) continue;
      if (collider.shape === 'segment') this.collideSegment(ball, collider);
      else this.collideCircleCollider(ball, collider);
    }

    for (const flipper of this.flippers) this.collideFlipper(ball, flipper);
    for (const rotor of this.rotors) this.collideRotor(ball, rotor);

    const finalSpeed = hypot(ball.vx, ball.vy);
    if (finalSpeed > MAX_SPEED) {
      const s = MAX_SPEED / finalSpeed;
      ball.vx *= s;
      ball.vy *= s;
    }
  }

  private collideSegment(ball: Ball, collider: SegmentCollider): void {
    const chain = this.slingChains.get(ball);
    const exhausted =
      collider.kind === 'sling' &&
      chain !== undefined &&
      chain.streak >= MAX_SLING_VOLLEY &&
      chain.timer > 0;
    const hit = collideCapsule(
      ball,
      collider.ax,
      collider.ay,
      collider.bx,
      collider.by,
      0,
      collider.kind === 'sling' && exhausted
        ? Math.min(collider.restitution, FATIGUED_SLING_RESTITUTION)
        : collider.restitution,
      collider.friction,
      null,
    );
    if (!hit) return;

    if (collider.kind === 'sling') {
      if (collider.cooldown <= 0) {
        const streak = (this.slingChains.get(ball)?.streak ?? 0) + 1;
        this.slingChains.set(ball, { streak, timer: SLING_VOLLEY_WINDOW });
        const driving = streak <= MAX_SLING_VOLLEY;
        if (driving && collider.kick > 0) {
          ball.vx += hit.nx * collider.kick;
          ball.vy += hit.ny * collider.kick;
        }
        collider.cooldown = hitInterval('sling');
        if (driving) collider.flash = 1;
        this.events.push({
          type: 'hit',
          colliderId: collider.id,
          kind: 'sling',
          x: hit.x,
          y: hit.y,
          speed: -hit.vn,
          ballId: ball.id,
        });
      }
    } else if (-hit.vn > 180 && this.wallEventCooldown <= 0) {
      this.wallEventCooldown = 0.055;
      this.events.push({
        type: 'wall-impact',
        x: hit.x,
        y: hit.y,
        speed: -hit.vn,
        ballId: ball.id,
      });
    }
  }

  private collideCircleCollider(ball: Ball, collider: CircleCollider): void {
    const hit = collideCircle(
      ball,
      collider.x,
      collider.y,
      collider.r,
      collider.restitution,
      collider.friction,
    );
    if (!hit) return;

    if (collider.kind === 'wall' || collider.kind === 'post') return;
    this.slingChains.delete(ball);
    if (collider.cooldown > 0) return;

    if (collider.kind === 'bumper' || collider.kind === 'boss') {
      if (collider.kick > 0) {
        ball.vx += hit.nx * collider.kick;
        ball.vy += hit.ny * collider.kick;
        // A near-vertical top hit would otherwise settle into a perpetual
        // bounce on the bumper's crown. Add a deterministic sideways bias so
        // every volley walks off the bumper and back into play.
        if (Math.abs(hit.nx) < 0.12 && hit.ny < -0.9) {
          ball.vx += this.topBias(collider, ball) * BUMPER_TOP_BIAS;
        }
      }
    } else if (collider.kind === 'sling' && collider.kick > 0) {
      ball.vx += hit.nx * collider.kick;
      ball.vy += hit.ny * collider.kick;
    }

    collider.cooldown = hitInterval(collider.kind);
    collider.flash = 1;
    this.events.push({
      type: 'hit',
      colliderId: collider.id,
      kind: collider.kind,
      x: hit.x,
      y: hit.y,
      speed: -hit.vn,
      ballId: ball.id,
    });
  }

  private collideFlipper(ball: Ball, flipper: Flipper): void {
    // Resting flippers are deliberately dead: a ball dropped onto them should
    // roll off toward the drain instead of ping-ponging forever. Raised
    // flippers recover their full elasticity for snappy saves and shots.
    const energy = clamp(Math.abs(flipper.angularVelocity) / 12, 0, 1);
    const restitution = 0.08 + (Math.max(0.08, flipper.restitution) - 0.08) * energy;
    const hit = collideCapsule(
      ball,
      flipper.pivotX,
      flipper.pivotY,
      flipper.tipX,
      flipper.tipY,
      flipper.radius,
      restitution,
      0.035,
      { pivotX: flipper.pivotX, pivotY: flipper.pivotY, omega: flipper.angularVelocity },
    );
    if (!hit) return;
    this.slingChains.delete(ball);
    flipper.touchedBall = true;
    ball.touchingFlipper = true;
    if (-hit.vn > 150 && flipper.hitSoundCooldown <= 0) {
      flipper.hitSoundCooldown = 0.07;
      this.events.push({
        type: 'hit',
        colliderId: flipper.id,
        kind: 'flipper',
        x: hit.x,
        y: hit.y,
        speed: -hit.vn,
        ballId: ball.id,
      });
    }
  }

  private collideRotor(ball: Ball, rotor: Rotor): void {
    for (let arm = 0; arm < rotor.arms; arm += 1) {
      const angle = rotor.angle + (arm * TAU) / rotor.arms;
      const ex = rotor.x + Math.cos(angle) * rotor.armLength;
      const ey = rotor.y + Math.sin(angle) * rotor.armLength;
      const hit = collideCapsule(
        ball,
        rotor.x,
        rotor.y,
        ex,
        ey,
        rotor.armRadius,
        ROTOR_RESTITUTION,
        0.03,
        { pivotX: rotor.x, pivotY: rotor.y, omega: rotor.angularSpeed },
      );
      if (!hit) continue;
      this.slingChains.delete(ball);

      const key = `${rotor.id}#${arm}`;
      const cooldown = this.rotorCooldowns.get(key) ?? 0;
      if (cooldown <= 0) {
        ball.vx += hit.nx * ROTOR_KICK;
        ball.vy += hit.ny * ROTOR_KICK;
        this.rotorCooldowns.set(key, hitInterval('rotor'));
        rotor.flash = 1;
        this.events.push({
          type: 'hit',
          colliderId: rotor.id,
          kind: 'rotor',
          x: hit.x,
          y: hit.y,
          speed: -hit.vn,
          ballId: ball.id,
        });
      }
    }
  }

  /**
   * Sideways nudge for a crown hit: bumpers on the left flank throw right,
   * bumpers on the right flank throw left, and the centre column alternates
   * by ball id so every ball deterministically walks off the crown.
   */
  private topBias(collider: CircleCollider, ball: Ball): number {
    const center = this.width / 2;
    if (collider.x < center - 10) return 1;
    if (collider.x > center + 10) return -1;
    return ball.id % 2 === 0 ? 1 : -1;
  }

  private resolveBallCollisions(balls: Ball[]): void {
    for (let i = 0; i < balls.length; i += 1) {
      const a = balls[i];
      if (!a || a.drained || a.state !== 'free') continue;
      for (let j = i + 1; j < balls.length; j += 1) {
        const b = balls[j];
        if (!b || b.drained || b.state !== 'free') continue;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = hypot(dx, dy);
        const minDist = a.radius + b.radius;
        if (dist >= minDist) continue;
        if (dist < 1e-6) {
          dx = 1;
          dy = 0;
          dist = 1;
        }
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minDist - dist;
        a.x -= nx * overlap * 0.5;
        a.y -= ny * overlap * 0.5;
        b.x += nx * overlap * 0.5;
        b.y += ny * overlap * 0.5;
        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          const jImpulse = (-(1 + 0.86) * vn) / 2;
          a.vx -= nx * jImpulse;
          a.vy -= ny * jImpulse;
          b.vx += nx * jImpulse;
          b.vy += ny * jImpulse;
        }
      }
    }
  }
}

/** Swept-free capsule-vs-ball resolution. Returns contact data when overlapping. */
function collideCapsule(
  ball: Ball,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  radius: number,
  restitution: number,
  friction: number,
  arm: AngularArm | null,
): CapsuleContact | null {
  const abx = bx - ax;
  const aby = by - ay;
  const len2 = abx * abx + aby * aby;
  let t = 0;
  if (len2 > 1e-9) {
    t = clamp(((ball.x - ax) * abx + (ball.y - ay) * aby) / len2, 0, 1);
  }
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  let dx = ball.x - cx;
  let dy = ball.y - cy;
  const sumR = ball.radius + radius;
  let dist = hypot(dx, dy);
  if (dist >= sumR) return null;

  if (dist < 1e-6) {
    // Degenerate contact: push back towards where the ball came from.
    let fx = ball.prevX - ball.x;
    let fy = ball.prevY - ball.y;
    let fl = hypot(fx, fy);
    if (fl < 1e-6) {
      fx = -aby;
      fy = abx;
      fl = hypot(fx, fy) || 1;
    }
    dx = fx / fl;
    dy = fy / fl;
    dist = 0.0001;
  }
  const nx = dx / dist;
  const ny = dy / dist;
  const penetration = sumR - dist;
  ball.x += nx * penetration;
  ball.y += ny * penetration;

  let vcx = 0;
  let vcy = 0;
  if (arm) {
    const rx = ball.x - nx * ball.radius - arm.pivotX;
    const ry = ball.y - ny * ball.radius - arm.pivotY;
    vcx = -arm.omega * ry;
    vcy = arm.omega * rx;
  }

  const rvx = ball.vx - vcx;
  const rvy = ball.vy - vcy;
  const vn = rvx * nx + rvy * ny;
  const contactX = ball.x - nx * ball.radius;
  const contactY = ball.y - ny * ball.radius;

  if (vn < 0) {
    const j = -(1 + restitution) * vn;
    ball.vx += nx * j;
    ball.vy += ny * j;

    // Coulomb-limited tangential friction. Keeps some roll and avoids grabbing.
    const tx = -ny;
    const ty = nx;
    const vt = rvx * tx + rvy * ty;
    const frictionDelta = clamp(-vt * friction * 2, -j * 0.35, j * 0.35);
    ball.vx += tx * frictionDelta;
    ball.vy += ty * frictionDelta;
    ball.spin += ((vt + frictionDelta) / ball.radius) * 0.22;
  }

  return { nx, ny, vn, x: contactX, y: contactY };
}

function collideCircle(
  ball: Ball,
  cx: number,
  cy: number,
  radius: number,
  restitution: number,
  friction: number,
): CapsuleContact | null {
  return collideCapsule(ball, cx, cy, cx, cy, radius, restitution, friction, null);
}
