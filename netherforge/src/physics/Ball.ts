export const BALL_RADIUS = 10;

export type BallState = 'free' | 'held' | 'ramp';

/** A pinball. Angular spin is tracked for rolling visuals and tangential friction. */
export class Ball {
  readonly id: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx = 0;
  vy = 0;
  readonly radius = BALL_RADIUS;
  /** Visual rotation (radians) and angular velocity (radians/second). */
  angle = 0;
  spin = 0;

  state: BallState = 'free';
  drained = false;
  touchingFlipper = false;

  // Kicker / trap state
  heldTimer = 0;
  holdX = 0;
  holdY = 0;
  holdVx = 0;
  holdVy = 0;
  holdKickerId = '';

  // Ramp (tunnel) traversal state
  rampId = '';
  rampT = 0;
  rampDuration = 1;
  rampPath: readonly { x: number; y: number }[] = [];
  rampExitX = 0;
  rampExitY = 0;
  rampExitVx = 0;
  rampExitVy = 0;

  // Launch / skill shot tracking
  fromLaunch = false;
  launchCharge = 0;

  // Anti-stuck tracking
  stuckTime = 0;

  constructor(id: number, x: number, y: number) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.prevX = x;
    this.prevY = y;
  }

  get speed(): number {
    return Math.hypot(this.vx, this.vy);
  }
}
