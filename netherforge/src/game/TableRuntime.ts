import type { BankId, TableDefinition, TargetDef } from './tables/types';
import { Ball } from '../physics/Ball';
import { Flipper, Rotor } from '../physics/Flipper';
import {
  makeCircle,
  makeSegment,
  type CircleCollider,
  type Collider,
  type SegmentCollider,
} from '../physics/colliders';
import { World, type PhysicsEvent } from '../physics/World';

/** Instantiated, dynamic version of a table definition. */
export class TableRuntime {
  readonly def: TableDefinition;
  readonly world: World;
  readonly colliders: Collider[] = [];
  readonly flippers: Flipper[] = [];
  readonly rotors: Rotor[] = [];
  readonly balls: Ball[] = [];

  private readonly targetDefs = new Map<string, TargetDef>();
  private readonly targetColliders = new Map<string, CircleCollider>();
  private readonly slingColliders = new Map<string, SegmentCollider>();
  private readonly slingBaseKick = new Map<string, number>();
  private readonly bumperColliders = new Map<string, CircleCollider>();
  private readonly bumperBaseKick = new Map<string, number>();
  readonly bossCollider: CircleCollider | null = null;
  readonly rampCooldowns = new Map<string, number>();
  kickerCooldowns = new Map<string, number>();

  constructor(def: TableDefinition) {
    this.def = def;

    for (const s of def.segments) {
      const col = makeSegment({ ...s, kind: 'wall' });
      this.colliders.push(col);
    }

    for (const s of def.slings) {
      const col = makeSegment({
        id: s.id,
        ax: s.ax,
        ay: s.ay,
        bx: s.bx,
        by: s.by,
        kind: 'sling',
        restitution: 0.42,
        friction: 0.03,
        kick: s.kick,
      });
      this.colliders.push(col);
      this.slingColliders.set(s.id, col);
      this.slingBaseKick.set(s.id, s.kick);
    }

    for (const b of def.bumpers) {
      const col = makeCircle({
        id: b.id,
        x: b.x,
        y: b.y,
        r: b.r,
        kind: 'bumper',
        kick: b.kick,
        restitution: 0.42,
        friction: 0.025,
      });
      this.colliders.push(col);
      this.bumperColliders.set(b.id, col);
      this.bumperBaseKick.set(b.id, b.kick);
    }

    for (const p of def.posts) {
      this.colliders.push(
        makeCircle({ id: p.id, x: p.x, y: p.y, r: p.r, kind: 'post', restitution: 0.72 }),
      );
    }

    for (const t of def.targets) {
      const col = makeCircle({
        id: t.id,
        x: t.x,
        y: t.y,
        r: t.r,
        kind: 'target',
        kick: t.kick ?? 0,
        restitution: 0.56,
        friction: 0.04,
      });
      this.colliders.push(col);
      this.targetDefs.set(t.id, t);
      this.targetColliders.set(t.id, col);
    }

    if (def.boss) {
      const b = def.boss;
      this.bossCollider = makeCircle({
        id: b.id,
        x: b.x,
        y: b.y,
        r: b.r,
        kind: 'boss',
        kick: b.kick,
        restitution: 0.48,
        friction: 0.03,
        enabled: false,
      });
      this.colliders.push(this.bossCollider);
    }

    this.flippers = def.flippers.map((f) => new Flipper(f));
    this.rotors = def.rotors.map((r) => new Rotor(r));

    for (const r of def.ramps) this.rampCooldowns.set(r.id, 0);
    for (const k of def.kickers) this.kickerCooldowns.set(k.id, 0);

    this.world = new World({
      width: def.width,
      height: def.height,
      drainY: def.drainY,
      gravity: def.gravity,
      colliders: this.colliders,
      flippers: this.flippers,
      rotors: this.rotors,
    });
  }

  drainWorldEvents(): PhysicsEvent[] {
    return this.world.drainEvents();
  }

  targetDef(id: string): TargetDef | undefined {
    return this.targetDefs.get(id);
  }

  targetCollider(id: string): CircleCollider | undefined {
    return this.targetColliders.get(id);
  }

  setTargetEnabled(id: string, enabled: boolean): void {
    const col = this.targetColliders.get(id);
    if (col) {
      col.enabled = enabled;
      if (enabled) col.cooldown = Math.min(col.cooldown, 0.08);
    }
  }

  targetsInBank(bank: BankId): TargetDef[] {
    return this.def.targets.filter((t) => t.bank === bank);
  }

  setTargetsInBank(bank: BankId, enabled: boolean): void {
    for (const t of this.targetsInBank(bank)) this.setTargetEnabled(t.id, enabled);
  }

  resetAllTargets(): void {
    for (const id of this.targetColliders.keys()) this.setTargetEnabled(id, true);
  }

  setFlippers(side: 'left' | 'right', pressed: boolean): void {
    for (const f of this.flippers) {
      if (f.side === side) f.setPressed(pressed);
    }
  }

  releaseFlippers(): void {
    for (const f of this.flippers) f.setPressed(false);
  }

  addBall(id: number, x: number, y: number, vx = 0, vy = 0): Ball {
    const ball = new Ball(id, x, y);
    ball.vx = vx;
    ball.vy = vy;
    this.balls.push(ball);
    return ball;
  }

  removeBall(ball: Ball): void {
    const index = this.balls.indexOf(ball);
    if (index >= 0) this.balls.splice(index, 1);
  }

  clearBalls(): void {
    this.balls.length = 0;
  }

  /**
   * Progressive difficulty: later cycles make bumpers/slings hit harder and
   * accelerates moving hazards. Values are absolute (not cumulative).
   */
  applyDifficulty(cycle: number): void {
    const tier = Math.max(0, cycle - 1);
    const kickScale = 1 + tier * 0.08;
    for (const [id, col] of this.bumperColliders) {
      col.kick = (this.bumperBaseKick.get(id) ?? col.baseKick) * kickScale;
    }
    for (const [id, col] of this.slingColliders) {
      col.kick = (this.slingBaseKick.get(id) ?? col.kick) * kickScale;
    }
    for (const rotor of this.rotors) rotor.setDifficulty(1 + tier * 0.12);
    if (this.bossCollider && this.def.boss) {
      this.bossCollider.kick = this.def.boss.kick * kickScale;
    }
  }

  /** Clears transient physics state before a new game. */
  reset(): void {
    this.clearBalls();
    this.releaseFlippers();
    this.resetAllTargets();
    for (const key of this.rampCooldowns.keys()) this.rampCooldowns.set(key, 0);
    for (const key of this.kickerCooldowns.keys()) this.kickerCooldowns.set(key, 0);
    for (const col of this.colliders) {
      col.cooldown = 0;
      col.flash = 0;
    }
    if (this.bossCollider && this.def.boss) {
      this.bossCollider.enabled = false;
      this.bossCollider.x = this.def.boss.x;
      this.bossCollider.y = this.def.boss.y;
    }
    this.world.drainEvents();
  }
}
