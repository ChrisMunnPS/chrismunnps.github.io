import { clamp } from '../core/math';

export interface FlipperInit {
  id: string;
  side: 'left' | 'right';
  pivotX: number;
  pivotY: number;
  length: number;
  radius: number;
  restAngle: number;
  activeAngle: number;
  angularSpeed?: number;
  restitution?: number;
}

/**
 * A kinematic capsule that rotates around a fixed pivot. Angles follow screen
 * coordinates (positive = clockwise). Left flippers rotate clockwise-to-counter-
 * clockwise (angle decreases when raised); right flippers mirror that.
 */
export class Flipper {
  readonly id: string;
  readonly side: 'left' | 'right';
  readonly pivotX: number;
  readonly pivotY: number;
  readonly length: number;
  readonly radius: number;
  readonly restAngle: number;
  readonly activeAngle: number;
  readonly angularSpeed: number;
  readonly restitution: number;

  angle: number;
  angularVelocity = 0;
  pressed = false;
  /** Set by the world whenever this flipper touched a ball in the last step. */
  touchedBall = false;
  hitSoundCooldown = 0;

  constructor(init: FlipperInit) {
    this.id = init.id;
    this.side = init.side;
    this.pivotX = init.pivotX;
    this.pivotY = init.pivotY;
    this.length = init.length;
    this.radius = init.radius;
    this.restAngle = init.restAngle;
    this.activeAngle = init.activeAngle;
    this.angularSpeed = init.angularSpeed ?? 22;
    this.restitution = init.restitution ?? 0.36;
    this.angle = init.restAngle;
  }

  setPressed(pressed: boolean): void {
    this.pressed = pressed;
  }

  get tipX(): number {
    return this.pivotX + Math.cos(this.angle) * this.length;
  }

  get tipY(): number {
    return this.pivotY + Math.sin(this.angle) * this.length;
  }

  /** True while the bat is not resting at its idle angle. */
  get isMoving(): boolean {
    return Math.abs(this.angularVelocity) > 0.5;
  }

  update(dt: number): void {
    if (this.hitSoundCooldown > 0) this.hitSoundCooldown = Math.max(0, this.hitSoundCooldown - dt);
    const target = this.pressed ? this.activeAngle : this.restAngle;
    const diff = target - this.angle;
    if (dt <= 0) {
      this.angularVelocity = 0;
      return;
    }
    const maxStep = this.angularSpeed * dt;
    if (Math.abs(diff) <= maxStep) {
      this.angularVelocity = clamp(diff / dt, -this.angularSpeed, this.angularSpeed);
      this.angle = target;
    } else {
      const step = Math.sign(diff) * maxStep;
      this.angle += step;
      this.angularVelocity = step / dt;
    }
  }
}

export interface RotorInit {
  id: string;
  x: number;
  y: number;
  armLength: number;
  armRadius: number;
  angularSpeed: number;
  arms?: number;
}

/** A constant-speed rotating hazard made of one or more capsule arms. */
export class Rotor {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly armLength: number;
  readonly armRadius: number;
  readonly baseAngularSpeed: number;
  readonly arms: number;
  angularSpeed: number;
  angle: number;
  flash = 0;

  constructor(init: RotorInit) {
    this.id = init.id;
    this.x = init.x;
    this.y = init.y;
    this.armLength = init.armLength;
    this.armRadius = init.armRadius;
    this.baseAngularSpeed = init.angularSpeed;
    this.angularSpeed = init.angularSpeed;
    this.arms = init.arms ?? 2;
    this.angle = 0;
  }

  update(dt: number): void {
    this.angle = (this.angle + this.angularSpeed * dt) % (Math.PI * 2);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 4);
  }

  /** Applies progressive difficulty scaling. */
  setDifficulty(scale: number): void {
    this.angularSpeed = this.baseAngularSpeed * scale;
  }
}
