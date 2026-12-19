import { clamp, distance, padScore } from '../core/math';
import type { MusicTrack, BannerTone, GameEvent, SfxName } from './events';
import { samplePath } from './path';
import { Scoring } from './Scoring';
import { TableRuntime } from './TableRuntime';
import { BONUS_TABLE } from './tables/bonusTable';
import { MAIN_CENTER_X, MAIN_TABLE } from './tables/mainTable';
import type {
  RampDef,
  KickerDef,
  BankId,
  BossDef,
  CreatureDef,
  CreatureKind,
  TableDefinition,
} from './tables/types';
import type { CircleCollider } from '../physics/colliders';
import type { PhysicsEvent } from '../physics/World';

export type SessionStatus = 'idle' | 'playing' | 'gameover';
export type SessionMode = 'main' | 'bonus';
export type NudgeDirection = 'left' | 'right' | 'forward';
export type MainBank = Exclude<BankId, 'vault'>;

export interface SavedRun {
  version: 1;
  score: number;
  ballsLeft: number;
  cycle: number;
  cinder: boolean[];
  seals: boolean[];
  sigils: boolean[];
  cinderCharges: number;
  cacheFound: boolean;
  bossDefeats: number;
  extraBallAwarded: boolean;
  bestCombo: number;
  bonusBank: number;
}

export interface BossSnapshot {
  active: boolean;
  hp: number;
  maxHp: number;
  time: number;
  maxTime: number;
  invulnerable: number;
  defeatCount: number;
}

export interface HudSnapshot {
  status: SessionStatus;
  mode: SessionMode;
  score: number;
  ballsLeft: number;
  cycle: number;
  multiplier: number;
  comboHits: number;
  comboTimerFraction: number;
  nextMultiplierIn: number;
  bonusBank: number;
  awaitingLaunch: boolean;
  isMultiball: boolean;
  ballCount: number;
  cinder: boolean[];
  seals: boolean[];
  sigils: boolean[];
  cinderCharges: number;
  cacheFound: boolean;
  boss: BossSnapshot;
  ballSaveSeconds: number;
  bonusTimer: number;
  bonusEarned: number;
  tiltFraction: number;
  tilted: boolean;
  bossDefeats: number;
  bestCombo: number;
  /** Number of imps currently roaming the main playfield. */
  creatureCount: number;
  /** Seconds until the next imp wakes (or retries when both are already loose). */
  nextCreatureIn: number;
}

/** Read-only view of one imp, used by the renderer and HUD. */
export interface CreatureSnapshot {
  id: string;
  kind: CreatureKind;
  name: string;
  x: number;
  y: number;
  radius: number;
  points: number;
  active: boolean;
  age: number;
  lifetime: number;
  timeLeft: number;
  phase: number;
}

interface CreatureRuntime {
  def: CreatureDef;
  active: boolean;
  age: number;
  x: number;
  y: number;
  timeLeft: number;
}

type TimerBanks = 'cinder' | 'sigils';

const NUDGE_COOLDOWN = 0.24;
const TILT_LIMIT = 3;
const TILT_WARN = 2;
const TILT_DRAIN_DELAY = 0.9;
const BALL_SAVE_ON_LAUNCH = 8;
const MAX_MULTIBALL_BALLS = 5;
const DEFAULT_BALLS = 3;
const CREATURE_FIRST_SPAWN = 3;
const CREATURE_SPAWN_INTERVAL = 6;
const CREATURE_ALL_ACTIVE_RETRY = 1.25;

/** Deterministic patrol position of an imp at a given age in seconds. */
export function creaturePosition(def: CreatureDef, age: number): { x: number; y: number } {
  const a = def.phase + age * def.speed;
  return {
    x: def.x + Math.sin(a) * def.patrolX,
    y: def.y + Math.cos(a * 1.37) * def.patrolY,
  };
}

/** Signature colour for each imp species (also used for bursts and popups). */
export function creatureColor(kind: CreatureKind): string {
  return kind === 'pyre-imp' ? '#ff7a2e' : '#b06bff';
}

function maxComboHitsForBank(bank: MainBank): number {
  return bank === 'sigils' ? 3 : bank === 'seals' ? 3 : 3;
}

/** Validates untrusted continue data. Returns null when the shape is unusable. */
export function sanitizeSavedRun(raw: unknown): SavedRun | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (r.version !== 1) return null;
  if (typeof r.score !== 'number' || !Number.isFinite(r.score) || r.score < 0) return null;
  const ballsLeft =
    typeof r.ballsLeft === 'number' && Number.isFinite(r.ballsLeft) ? Math.floor(r.ballsLeft) : 0;
  const cycle = typeof r.cycle === 'number' && Number.isFinite(r.cycle) ? Math.floor(r.cycle) : 0;
  if (ballsLeft < 1 || ballsLeft > 9 || cycle < 1 || cycle > 999) return null;

  const boolArray = (value: unknown): boolean[] | null => {
    if (!Array.isArray(value) || value.length !== 3) return null;
    if (!value.every((v) => typeof v === 'boolean')) return null;
    return value as boolean[];
  };
  const cinder = boolArray(r.cinder);
  const seals = boolArray(r.seals);
  const sigils = boolArray(r.sigils);
  if (!cinder || !seals || !sigils) return null;

  const finite = (value: unknown, fallback: number, min: number, max: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? clamp(value, min, max) : fallback;

  return {
    version: 1,
    score: Math.floor(r.score),
    ballsLeft,
    cycle,
    cinder: [...cinder],
    seals: [...seals],
    sigils: [...sigils],
    cinderCharges: Math.floor(finite(r.cinderCharges, 0, 0, 2)),
    cacheFound: r.cacheFound === true,
    bossDefeats: Math.floor(finite(r.bossDefeats, 0, 0, 9999)),
    extraBallAwarded: r.extraBallAwarded === true,
    bestCombo: Math.floor(finite(r.bestCombo, 0, 0, 99999)),
    bonusBank: Math.floor(finite(r.bonusBank, 0, 0, 9_999_999)),
  };
}

/**
 * Complete rules + simulation session for one game. It owns both table
 * runtimes, runs fixed physics steps, resolves objectives and emits domain
 * events consumed by the renderer, audio engine and DOM UI.
 */
export class GameSession {
  readonly main = new TableRuntime(MAIN_TABLE);
  readonly bonus = new TableRuntime(BONUS_TABLE);
  readonly scoring = new Scoring();
  readonly events: GameEvent[] = [];

  status: SessionStatus = 'idle';
  mode: SessionMode = 'main';
  ballsLeft = 0;
  cycle = 1;
  bonusTimer = 0;
  bonusEarned = 0;
  bonusStarts = 0;
  ballSaveTimer = 0;
  elapsed = 0;

  readonly bankProgress: Record<MainBank, boolean[]> = {
    cinder: [false, false, false],
    seals: [false, false, false],
    sigils: [false, false, false],
  };
  cinderCharges = 0;
  cacheFound = false;
  cacheFoundThisBall = false;
  extraBallAwarded = false;

  boss: BossSnapshot = {
    active: false,
    hp: 0,
    maxHp: 0,
    time: 0,
    maxTime: 0,
    invulnerable: 0,
    defeatCount: 0,
  };

  tiltMeter = 0;
  tilted = false;

  private nextBallId = 1;
  private flipperDown = { left: false, right: false };
  private bankResets: Record<TimerBanks, number> = { cinder: 0, sigils: 0 };
  private nudgeCooldown = 0;
  private tiltDrainTimer = 0;
  private tiltWarned = false;
  /** One drain-save per ball; a saved ball relaunches without a fresh save. */
  private ballSaveAvailable = true;
  private bonusRecharges: { id: string; timer: number }[] = [];
  private creatureStates: CreatureRuntime[] = [];
  private creatureSpawnTimer = CREATURE_FIRST_SPAWN;
  private nextCreatureIndex = 0;
  private creatureBannerShown = false;

  constructor() {
    this.resetSessionState();
    this.enterIdle();
  }

  get activeTable(): TableRuntime {
    return this.mode === 'bonus' ? this.bonus : this.main;
  }

  get isMultiball(): boolean {
    return this.status === 'playing' && this.mode === 'main' && this.main.balls.length > 1;
  }

  get awaitingLaunch(): boolean {
    if (this.status !== 'playing' || this.mode !== 'main') return false;
    const launch = MAIN_TABLE.launch;
    if (!launch) return false;
    return this.main.balls.some(
      (b) =>
        b.state === 'free' &&
        !b.drained &&
        b.x >= launch.laneMinX - 2 &&
        b.x <= launch.laneMaxX + 2 &&
        b.y > 1690 &&
        b.speed < 80,
    );
  }

  get desiredMusicTrack(): MusicTrack {
    if (this.status === 'gameover') return 'gameover';
    if (this.status !== 'playing') return 'main';
    if (this.mode === 'bonus') return 'bonus';
    if (this.boss.active) return 'boss';
    if (this.isMultiball) return 'intense';
    return 'main';
  }

  drainEvents(): GameEvent[] {
    if (this.events.length === 0) return [];
    return this.events.splice(0, this.events.length);
  }

  /** Called by the app once after draining events for the frame. */
  clearEvents(): void {
    this.events.length = 0;
  }

  // ---------------------------------------------------------------- lifecycle

  newGame(): void {
    this.resetSessionState();
    this.status = 'playing';
    this.mode = 'main';
    this.ballsLeft = DEFAULT_BALLS;
    this.cycle = 1;
    this.applyDifficulty();
    this.spawnLaunchBall();
    this.emit({
      type: 'banner',
      title: 'RITE BEGINS',
      subtitle: 'Hold LAUNCH to charge, release to fire',
      tone: 'violet',
    });
    this.emit({ type: 'flash', color: MAIN_TABLE.theme.primary, alpha: 0.18 });
  }

  continueGame(run: SavedRun): void {
    this.resetSessionState();
    this.status = 'playing';
    this.mode = 'main';
    this.scoring.score = run.score;
    this.scoring.bonusBank = run.bonusBank;
    this.scoring.bestCombo = run.bestCombo;
    this.ballsLeft = run.ballsLeft;
    this.cycle = run.cycle;
    this.bankProgress.cinder = [...run.cinder];
    this.bankProgress.seals = [...run.seals];
    this.bankProgress.sigils = [...run.sigils];
    this.cinderCharges = run.cinderCharges;
    this.cacheFound = run.cacheFound;
    this.extraBallAwarded = run.extraBallAwarded;
    this.boss.defeatCount = run.bossDefeats;
    // A pause can happen between bank completion and its reset timer. Normalise
    // fully-lit banks so the resumed run can never be stuck.
    for (const bank of ['cinder', 'seals', 'sigils'] as const) {
      if (this.bankProgress[bank].every(Boolean)) this.bankProgress[bank].fill(false);
    }
    this.applyDifficulty();
    this.syncMainTargets();
    this.spawnLaunchBall();
    this.emit({
      type: 'banner',
      title: 'RITE RESUMED',
      subtitle: `${this.ballsLeft} ball${this.ballsLeft === 1 ? '' : 's'} · Cycle ${this.cycle}`,
      tone: 'cyan',
    });
  }

  exportSavedRun(): SavedRun {
    return {
      version: 1,
      score: this.scoring.score,
      ballsLeft: Math.max(1, this.ballsLeft),
      cycle: this.cycle,
      cinder: [...this.bankProgress.cinder],
      seals: [...this.bankProgress.seals],
      sigils: [...this.bankProgress.sigils],
      cinderCharges: this.cinderCharges,
      cacheFound: this.cacheFound,
      bossDefeats: this.boss.defeatCount,
      extraBallAwarded: this.extraBallAwarded,
      bestCombo: this.scoring.bestCombo,
      bonusBank: this.scoring.bonusBank,
    };
  }

  private resetSessionState(): void {
    this.main.reset();
    this.bonus.reset();
    this.scoring.reset();
    this.ballsLeft = 0;
    this.cycle = 1;
    this.bonusTimer = 0;
    this.bonusEarned = 0;
    this.ballSaveTimer = 0;
    this.elapsed = 0;
    this.bankProgress.cinder = [false, false, false];
    this.bankProgress.seals = [false, false, false];
    this.bankProgress.sigils = [false, false, false];
    this.cinderCharges = 0;
    this.cacheFound = false;
    this.cacheFoundThisBall = false;
    this.extraBallAwarded = false;
    this.boss = {
      active: false,
      hp: 0,
      maxHp: 0,
      time: 0,
      maxTime: 0,
      invulnerable: 0,
      defeatCount: 0,
    };
    this.bankResets = { cinder: 0, sigils: 0 };
    this.bonusRecharges = [];
    this.tiltMeter = 0;
    this.tiltWarned = false;
    this.tilted = false;
    this.tiltDrainTimer = 0;
    this.nudgeCooldown = 0;
    this.ballSaveAvailable = true;
    this.resetCreatures();
  }

  private resetCreatures(): void {
    this.creatureStates = MAIN_TABLE.creatures.map((def) => ({
      def,
      active: false,
      age: 0,
      x: def.x,
      y: def.y,
      timeLeft: 0,
    }));
    this.creatureSpawnTimer = CREATURE_FIRST_SPAWN;
    this.nextCreatureIndex = 0;
    this.creatureBannerShown = false;
  }

  /** Despawns every imp without scoring and restarts the awakening timer. */
  private clearCreatures(): void {
    for (const c of this.creatureStates) {
      c.active = false;
      c.age = 0;
      c.timeLeft = 0;
      c.x = c.def.x;
      c.y = c.def.y;
    }
    this.creatureSpawnTimer = CREATURE_FIRST_SPAWN;
    this.nextCreatureIndex = 0;
  }

  /** Current imp states (inactive entries stay at their anchor for stable HUD counts). */
  getCreatureSnapshots(): CreatureSnapshot[] {
    return this.creatureStates.map((c) => ({
      id: c.def.id,
      kind: c.def.kind,
      name: c.def.name,
      x: c.x,
      y: c.y,
      radius: c.def.radius,
      points: c.def.points,
      active: c.active,
      age: c.age,
      lifetime: c.def.lifetime,
      timeLeft: c.timeLeft,
      phase: c.def.phase,
    }));
  }

  private enterIdle(): void {
    this.status = 'idle';
    this.mode = 'main';
    for (const flipper of this.bonus.flippers) flipper.angle = flipper.restAngle;
    for (const flipper of this.main.flippers) flipper.angle = flipper.restAngle;
  }

  private applyDifficulty(): void {
    this.main.applyDifficulty(this.cycle);
    this.bonus.applyDifficulty(this.cycle);
  }

  // ------------------------------------------------------------------ commands

  /** Fires the plunger. `charge` is 0..1 and always reaches the top orbit. */
  launch(charge: number): boolean {
    if (this.status !== 'playing' || this.mode !== 'main' || this.tilted) return false;
    const launch = MAIN_TABLE.launch;
    if (!launch) return false;
    const ball = this.main.balls.find(
      (b) =>
        b.state === 'free' &&
        !b.drained &&
        b.x >= launch.laneMinX - 2 &&
        b.x <= launch.laneMaxX + 2 &&
        b.y > 1690 &&
        b.speed < 80,
    );
    if (!ball) return false;
    const c = clamp(charge, 0, 1);
    const speed = launch.minSpeed + (launch.maxSpeed - launch.minSpeed) * c;
    ball.x = launch.ballX;
    ball.y = Math.min(ball.y, launch.ballY);
    ball.vx = 0;
    ball.vy = -speed;
    ball.fromLaunch = true;
    ball.launchCharge = c;
    ball.stuckTime = 0;
    if (this.ballSaveAvailable) {
      this.ballSaveTimer = Math.max(this.ballSaveTimer, BALL_SAVE_ON_LAUNCH);
    }
    this.emit({ type: 'sfx', name: 'launch', intensity: 0.6 + c * 0.4 });
    this.emit({
      type: 'burst',
      x: ball.x,
      y: ball.y + 12,
      color: MAIN_TABLE.theme.accent,
      count: 10,
      kind: 'sparks',
    });
    this.emit({ type: 'shake', amount: 2 + c * 2 });
    return true;
  }

  setFlipper(side: 'left' | 'right', pressed: boolean): void {
    if (!pressed) {
      if (this.flipperDown[side]) {
        this.flipperDown[side] = false;
        this.activeTable.setFlippers(side, false);
      }
      return;
    }
    if (this.status !== 'playing' || this.tilted) return;
    if (this.flipperDown[side]) return;
    this.flipperDown[side] = true;
    this.activeTable.setFlippers(side, true);
    this.emit({ type: 'sfx', name: 'flipper', intensity: 0.75 });
  }

  /** Releases all held flippers and cancels input state (used on pause / mode switches). */
  releaseInputs(): void {
    this.flipperDown.left = false;
    this.flipperDown.right = false;
    this.main.releaseFlippers();
    this.bonus.releaseFlippers();
  }

  nudge(direction: NudgeDirection): boolean {
    if (this.status !== 'playing' || this.tilted || this.nudgeCooldown > 0) return false;
    this.nudgeCooldown = NUDGE_COOLDOWN;
    this.tiltMeter += direction === 'forward' ? 1.05 : 0.85;
    let ix: number;
    let iy = 0;
    let shake = 5;
    if (direction === 'left') ix = -98;
    else if (direction === 'right') ix = 98;
    else {
      ix = this.nextBallId % 2 === 0 ? 14 : -14;
      iy = -95;
      shake = 7;
    }
    if (direction === 'left' || direction === 'right') iy = -14;
    for (const ball of this.activeTable.balls) {
      if (ball.state !== 'free' || ball.drained) continue;
      ball.vx += ix;
      ball.vy += iy;
    }
    this.emit({ type: 'sfx', name: 'nudge', intensity: 0.7 });
    this.emit({ type: 'shake', amount: shake });
    if (this.tiltMeter >= TILT_LIMIT) {
      this.triggerTilt();
    } else if (this.tiltMeter >= TILT_WARN && !this.tiltWarned) {
      this.tiltWarned = true;
      this.emit({
        type: 'banner',
        title: 'TILT WARNING',
        subtitle: 'One more shove ends the ball',
        tone: 'crimson',
      });
      this.emit({ type: 'sfx', name: 'tiltWarning' });
      this.emit({ type: 'shake', amount: 9 });
    }
    return true;
  }

  // ------------------------------------------------------------------ snapshots

  getHud(): HudSnapshot {
    return {
      status: this.status,
      mode: this.mode,
      score: this.scoring.score,
      ballsLeft: this.ballsLeft,
      cycle: this.cycle,
      multiplier: this.scoring.multiplier,
      comboHits: this.scoring.comboHits,
      comboTimerFraction: this.scoring.comboTimerFraction,
      nextMultiplierIn: this.scoring.nextMultiplierIn,
      bonusBank: this.scoring.bonusBank,
      awaitingLaunch: this.awaitingLaunch,
      isMultiball: this.isMultiball,
      ballCount: this.activeTable.balls.length,
      cinder: [...this.bankProgress.cinder],
      seals: [...this.bankProgress.seals],
      sigils: [...this.bankProgress.sigils],
      cinderCharges: this.cinderCharges,
      cacheFound: this.cacheFound,
      boss: { ...this.boss, invulnerable: 0 },
      ballSaveSeconds: Math.max(0, Math.ceil(this.ballSaveTimer)),
      bonusTimer: Math.max(0, this.bonusTimer),
      bonusEarned: this.bonusEarned,
      tiltFraction: clamp(this.tiltMeter / TILT_LIMIT, 0, 1),
      tilted: this.tilted,
      bossDefeats: this.boss.defeatCount,
      bestCombo: this.scoring.bestCombo,
      creatureCount: this.creatureStates.filter((c) => c.active).length,
      nextCreatureIn: this.creatureSpawnTimer,
    };
  }

  /** World-space y the camera should track. Lowest ball wins so the player can defend. */
  cameraFocusY(): number {
    const balls = this.activeTable.balls;
    if (this.mode === 'bonus') return BONUS_TABLE.viewHeight / 2;
    if (balls.length === 0) return MAIN_TABLE.launch?.ballY ?? 1500;
    let lowest = -Infinity;
    for (const ball of balls) {
      if (ball.state === 'ramp') continue;
      if (ball.y > lowest) lowest = ball.y;
    }
    if (!Number.isFinite(lowest)) {
      const rampBall = balls[0];
      return rampBall ? rampBall.y : 1500;
    }
    return lowest;
  }

  // ------------------------------------------------------------------ simulation

  step(dt: number): void {
    if (this.status !== 'playing' || dt <= 0) return;
    this.elapsed += dt;
    this.scoring.step(dt);

    if (this.nudgeCooldown > 0) this.nudgeCooldown = Math.max(0, this.nudgeCooldown - dt);
    if (!this.tilted && this.tiltMeter > 0) {
      this.tiltMeter = Math.max(0, this.tiltMeter - dt * 0.42);
      if (this.tiltMeter < TILT_WARN - 0.6) this.tiltWarned = false;
    }

    this.tickTimers(dt);

    if (this.tilted) {
      this.tiltDrainTimer -= dt;
      if (this.tiltDrainTimer <= 0) {
        this.performTiltPenalty();
        if (this.status !== 'playing') return;
      }
    }

    if (this.mode === 'main') this.stepMain(dt);
    else this.stepBonus(dt);
  }

  private tickTimers(dt: number): void {
    for (const bank of ['cinder', 'sigils'] as const) {
      if (this.bankResets[bank] <= 0) continue;
      this.bankResets[bank] -= dt;
      if (this.bankResets[bank] <= 0) {
        this.bankResets[bank] = 0;
        this.resetBank(bank);
      }
    }
    for (const [id, cd] of this.main.rampCooldowns) {
      if (cd > 0) this.main.rampCooldowns.set(id, Math.max(0, cd - dt));
    }
    for (const [id, cd] of this.main.kickerCooldowns) {
      if (cd > 0) this.main.kickerCooldowns.set(id, Math.max(0, cd - dt));
    }
    if (this.bonusRecharges.length > 0) {
      for (const item of this.bonusRecharges) item.timer -= dt;
      const ready = this.bonusRecharges.filter((item) => item.timer <= 0);
      if (ready.length > 0) {
        for (const item of ready) this.bonus.setTargetEnabled(item.id, true);
        this.bonusRecharges = this.bonusRecharges.filter((item) => item.timer > 0);
      }
    }
  }

  private stepMain(dt: number): void {
    const table = this.main;

    if (this.ballSaveTimer > 0 && !this.awaitingLaunch) {
      this.ballSaveTimer = Math.max(0, this.ballSaveTimer - dt);
    }

    if (this.boss.active) {
      if (this.boss.invulnerable > 0)
        this.boss.invulnerable = Math.max(0, this.boss.invulnerable - dt);
      this.boss.time -= dt;
      const def = MAIN_TABLE.boss;
      const col = table.bossCollider;
      if (def && col) {
        col.x = def.x + Math.sin(this.elapsed * 1.4) * def.motionX;
        col.y = def.y + Math.cos(this.elapsed * 1.1) * def.motionY;
      }
      if (this.boss.time <= 0) this.endBossByTimeout();
    }

    this.updateSpecialBalls(table, dt);
    this.updateCreatures(dt);
    table.world.step(table.balls, dt);
    const physicsEvents = table.world.drainEvents();
    for (const event of physicsEvents) {
      if (this.status !== 'playing' || this.mode !== 'main') break;
      this.handlePhysicsEvent('main', event);
    }
    if (this.status !== 'playing' || this.mode !== 'main') return;

    this.checkMainSensors();
    if (this.status !== 'playing' || this.mode !== 'main') return;
    this.resolveCreatureContacts();
    if (this.status !== 'playing' || this.mode !== 'main') return;
    this.updateStuckBalls(table, dt);
  }

  private stepBonus(dt: number): void {
    if (this.bonusTimer > 0) {
      this.bonusTimer -= dt;
      if (this.bonusTimer <= 0) {
        this.bonusTimer = 0;
        this.endBonus('time');
        return;
      }
    }
    const table = this.bonus;
    table.world.step(table.balls, dt);
    const physicsEvents = table.world.drainEvents();
    for (const event of physicsEvents) {
      if (this.status !== 'playing' || this.mode !== 'bonus') break;
      this.handlePhysicsEvent('bonus', event);
    }
    if (this.status !== 'playing' || this.mode !== 'bonus') return;
    this.updateStuckBalls(table, dt);
  }

  // ------------------------------------------------------------- physics events

  private handlePhysicsEvent(mode: SessionMode, event: PhysicsEvent): void {
    if (mode === 'main') this.handleMainPhysicsEvent(event);
    else this.handleBonusPhysicsEvent(event);
  }

  private handleMainPhysicsEvent(event: PhysicsEvent): void {
    if (event.type === 'wall-impact') {
      this.emit({ type: 'sfx', name: 'rail', intensity: clamp(event.speed / 900, 0.25, 1) });
      return;
    }
    if (event.type === 'drain') {
      this.handleMainDrain(event.ballId);
      return;
    }

    const { kind, colliderId, x, y } = event;
    switch (kind) {
      case 'bumper': {
        const def = MAIN_TABLE.bumpers.find((b) => b.id === colliderId);
        if (!def) return;
        this.award(def.points, def.label, x, y, this.bumperColor(def.id));
        this.emit({
          type: 'sfx',
          name: 'bumper',
          intensity: clamp(event.speed / 1200 + 0.45, 0.5, 1),
        });
        this.emit({
          type: 'burst',
          x,
          y,
          color: this.bumperColor(def.id),
          count: 9,
          kind: 'sparks',
        });
        this.emit({ type: 'shake', amount: 2.4 });
        return;
      }
      case 'sling': {
        const def = MAIN_TABLE.slings.find((s) => s.id === colliderId);
        this.award(def?.points ?? 100, def?.label ?? 'SLING', x, y, MAIN_TABLE.theme.accent);
        this.emit({ type: 'sfx', name: 'sling', intensity: 0.75 });
        this.emit({
          type: 'burst',
          x,
          y,
          color: MAIN_TABLE.theme.accent,
          count: 6,
          kind: 'sparks',
        });
        this.emit({ type: 'shake', amount: 1.8 });
        return;
      }
      case 'target': {
        this.handleMainTarget(colliderId);
        return;
      }
      case 'boss': {
        this.handleBossHit(x, y);
        return;
      }
      case 'rotor': {
        this.award(200, 'WRAITH BLADE', x, y, MAIN_TABLE.theme.secondary);
        this.emit({ type: 'sfx', name: 'rotor', intensity: 0.7 });
        this.emit({
          type: 'burst',
          x,
          y,
          color: MAIN_TABLE.theme.secondary,
          count: 5,
          kind: 'sparks',
        });
        return;
      }
      case 'flipper': {
        this.emit({ type: 'sfx', name: 'rail', intensity: clamp(event.speed / 2400, 0.2, 0.55) });
        return;
      }
      default:
        return;
    }
  }

  private handleBonusPhysicsEvent(event: PhysicsEvent): void {
    if (event.type === 'wall-impact') {
      this.emit({ type: 'sfx', name: 'rail', intensity: clamp(event.speed / 900, 0.25, 1) });
      return;
    }
    if (event.type === 'drain') {
      this.endBonus('drain');
      return;
    }
    const { kind, colliderId, x, y } = event;
    const theme = BONUS_TABLE.theme;
    switch (kind) {
      case 'bumper': {
        const def = BONUS_TABLE.bumpers.find((b) => b.id === colliderId);
        if (!def) return;
        const res = this.award(
          def.points,
          def.label,
          x,
          y,
          def.id === 'vault-core' ? theme.accent : theme.primary,
          { bank: false },
        );
        this.bonusEarned += res.gained;
        this.emit({ type: 'sfx', name: 'bumper', intensity: def.id === 'vault-core' ? 1 : 0.8 });
        this.emit({
          type: 'burst',
          x,
          y,
          color: def.id === 'vault-core' ? theme.accent : theme.primary,
          count: def.id === 'vault-core' ? 16 : 9,
          kind: 'sparks',
        });
        this.emit({ type: 'shake', amount: def.id === 'vault-core' ? 5 : 2.5 });
        return;
      }
      case 'sling': {
        const def = BONUS_TABLE.slings.find((s) => s.id === colliderId);
        const res = this.award(
          def?.points ?? 150,
          def?.label ?? 'VAULT SLING',
          x,
          y,
          theme.secondary,
          { bank: false },
        );
        this.bonusEarned += res.gained;
        this.emit({ type: 'sfx', name: 'sling', intensity: 0.75 });
        this.emit({ type: 'burst', x, y, color: theme.secondary, count: 6, kind: 'sparks' });
        this.emit({ type: 'shake', amount: 1.8 });
        return;
      }
      case 'target': {
        const def = BONUS_TABLE.targets.find((t) => t.id === colliderId);
        if (!def) return;
        const res = this.award(def.points, def.label, x, y, theme.accent, { bank: false });
        this.bonusEarned += res.gained;
        this.bonus.setTargetEnabled(def.id, false);
        this.bonusRecharges.push({ id: def.id, timer: 1.5 });
        this.emit({ type: 'sfx', name: 'target', intensity: 0.9 });
        this.emit({ type: 'burst', x, y, color: theme.accent, count: 12, kind: 'shards' });
        this.emit({ type: 'shake', amount: 2 });
        return;
      }
      case 'flipper': {
        this.emit({ type: 'sfx', name: 'rail', intensity: clamp(event.speed / 2400, 0.2, 0.55) });
        return;
      }
      default:
        return;
    }
  }

  private bumperColor(id: string): string {
    if (id.startsWith('bumper-upper')) return MAIN_TABLE.theme.secondary;
    return MAIN_TABLE.theme.accent;
  }

  // ------------------------------------------------------------------ imps

  /** True while at least one ball is actually in play (not parked in the launch lane). */
  private hasBallInPlay(): boolean {
    const launch = MAIN_TABLE.launch;
    return this.main.balls.some((b) => {
      if (b.drained) return false;
      if (b.state !== 'free' || !launch) return true;
      const restingInLane =
        b.x >= launch.laneMinX - 2 && b.x <= launch.laneMaxX + 2 && b.y > 1690 && b.speed < 80;
      return !restingInLane;
    });
  }

  /**
   * Wakes and moves imps while a ball is in play. Their timer is frozen while
   * the ball waits on the plunger, so every ball gets the same opening beat.
   */
  private updateCreatures(dt: number): void {
    if (this.tilted || this.mode !== 'main' || !this.hasBallInPlay()) return;
    for (const c of this.creatureStates) {
      if (!c.active) continue;
      c.age += dt;
      c.timeLeft = Math.max(0, c.def.lifetime - c.age);
      if (c.age >= c.def.lifetime) {
        this.fleeCreature(c);
        continue;
      }
      const pos = creaturePosition(c.def, c.age);
      c.x = pos.x;
      c.y = pos.y;
    }
    this.creatureSpawnTimer = Math.max(0, this.creatureSpawnTimer - dt);
    if (this.creatureSpawnTimer <= 0) this.spawnCreature();
  }

  private spawnCreature(): void {
    const total = this.creatureStates.length;
    for (let i = 0; i < total; i += 1) {
      const idx = (this.nextCreatureIndex + i) % total;
      const c = this.creatureStates[idx];
      if (!c || c.active) continue;
      c.active = true;
      c.age = 0;
      c.timeLeft = c.def.lifetime;
      const pos = creaturePosition(c.def, 0);
      c.x = pos.x;
      c.y = pos.y;
      this.nextCreatureIndex = (idx + 1) % total;
      this.creatureSpawnTimer = CREATURE_SPAWN_INTERVAL;
      const color = creatureColor(c.def.kind);
      this.emit({ type: 'sfx', name: 'creatureSpawn', intensity: 0.8 });
      this.emit({ type: 'burst', x: c.x, y: c.y, color, count: 10, kind: 'smoke' });
      this.emit({
        type: 'popup',
        x: c.x,
        y: c.y - c.def.radius - 10,
        text: `${c.def.name} WAKES`,
        color,
      });
      this.emit({ type: 'shake', amount: 2 });
      if (!this.creatureBannerShown) {
        this.creatureBannerShown = true;
        this.emit({
          type: 'banner',
          title: 'IMPS STIR',
          subtitle: `Strike ${c.def.name} with the ball for bonus points`,
          tone: 'violet',
        });
      }
      return;
    }
    this.creatureSpawnTimer = CREATURE_ALL_ACTIVE_RETRY;
  }

  private fleeCreature(c: CreatureRuntime): void {
    c.active = false;
    c.age = 0;
    c.timeLeft = 0;
    const color = creatureColor(c.def.kind);
    this.emit({ type: 'sfx', name: 'creatureFlee', intensity: 0.7 });
    this.emit({ type: 'burst', x: c.x, y: c.y, color, count: 9, kind: 'smoke' });
  }

  /** A free ball touching an active imp banishes it and scores its bounty. */
  private resolveCreatureContacts(): void {
    for (const c of this.creatureStates) {
      if (!c.active) continue;
      for (const ball of this.main.balls) {
        if (ball.state !== 'free' || ball.drained) continue;
        if (distance(ball.x, ball.y, c.x, c.y) > c.def.radius + ball.radius) continue;
        this.banishCreature(c);
        break;
      }
    }
  }

  private banishCreature(c: CreatureRuntime): void {
    const def = c.def;
    const color = creatureColor(def.kind);
    c.active = false;
    c.timeLeft = 0;
    this.award(def.points, def.name, c.x, c.y - def.radius - 10, color);
    this.emit({ type: 'sfx', name: 'creatureBanish', intensity: 0.95 });
    this.emit({ type: 'burst', x: c.x, y: c.y, color, count: 18, kind: 'shards' });
    this.emit({ type: 'burst', x: c.x, y: c.y, color, count: 10, kind: 'ring' });
    this.emit({ type: 'shake', amount: 5 });
    this.emit({ type: 'flash', color, alpha: 0.1 });
  }

  // ------------------------------------------------------------- main targets

  private handleMainTarget(colliderId: string): void {
    const def = this.main.targetDef(colliderId);
    if (!def || def.bank === 'vault') return;
    const bank = def.bank;
    const progress = this.bankProgress[bank];
    if (progress[def.index]) {
      this.main.setTargetEnabled(colliderId, false);
      return;
    }
    progress[def.index] = true;
    this.main.setTargetEnabled(colliderId, false);

    const colors: Record<MainBank, string> = {
      cinder: MAIN_TABLE.theme.accent,
      seals: MAIN_TABLE.theme.secondary,
      sigils: MAIN_TABLE.theme.primary,
    };
    const sfx: Record<MainBank, SfxName> = { cinder: 'target', seals: 'seal', sigils: 'sigil' };
    const color = colors[bank];
    this.award(def.points, def.label, def.x, def.y, color);
    this.emit({ type: 'sfx', name: sfx[bank], intensity: 0.9 });
    this.emit({ type: 'burst', x: def.x, y: def.y, color, count: 12, kind: 'shards' });
    this.emit({ type: 'shake', amount: 2.5 });

    if (!this.bankComplete(bank)) return;
    if (bank === 'cinder') this.completeCinderBank(def.x, def.y);
    else if (bank === 'seals') this.completeSealsBank(def.x, def.y);
    else this.completeSigilsBank(def.x, def.y);
  }

  private bankComplete(bank: MainBank): boolean {
    const progress = this.bankProgress[bank];
    return progress.length >= maxComboHitsForBank(bank) && progress.every(Boolean);
  }

  private completeCinderBank(x: number, y: number): void {
    const color = MAIN_TABLE.theme.accent;
    this.cinderCharges = Math.min(3, this.cinderCharges + 1);
    this.award(2500, 'CINDER BANK', MAIN_CENTER_X, 1392, color);
    this.emit({ type: 'sfx', name: 'bankComplete', intensity: 0.9 });
    this.emit({ type: 'burst', x, y, color, count: 20, kind: 'ring' });
    this.emit({ type: 'flash', color, alpha: 0.16 });
    this.emit({ type: 'shake', amount: 7 });

    const resetDelay = Math.max(0.9, 2.2 - (this.cycle - 1) * 0.2);
    this.bankResets.cinder = resetDelay;

    if (this.cinderCharges >= 3) {
      this.cinderCharges = 0;
      this.startMultiball();
    } else {
      this.emit({
        type: 'banner',
        title: 'CINDER BANK COMPLETE',
        subtitle: `Forge charge ${this.cinderCharges} of 3`,
        tone: 'gold',
      });
    }
  }

  private completeSealsBank(x: number, y: number): void {
    this.award(5000, 'ECLIPSE GATE', MAIN_CENTER_X, 888, MAIN_TABLE.theme.secondary);
    this.emit({ type: 'burst', x, y, color: MAIN_TABLE.theme.secondary, count: 28, kind: 'ring' });
    this.emit({ type: 'shake', amount: 10 });
    this.startBonus();
  }

  private completeSigilsBank(x: number, y: number): void {
    this.award(7500, 'HOLLOW CONVOCATION', MAIN_CENTER_X, 380, MAIN_TABLE.theme.primary);
    this.emit({ type: 'burst', x, y, color: MAIN_TABLE.theme.primary, count: 26, kind: 'ring' });
    this.emit({ type: 'shake', amount: 10 });
    this.startBoss();
  }

  private resetBank(bank: TimerBanks): void {
    this.bankProgress[bank] = [false, false, false];
    this.main.setTargetsInBank(bank, true);
  }

  private syncMainTargets(): void {
    for (const bank of ['cinder', 'seals', 'sigils'] as const) {
      const targets = this.main.targetsInBank(bank);
      for (const t of targets) {
        this.main.setTargetEnabled(t.id, !this.bankProgress[bank][t.index]);
      }
    }
  }

  // ------------------------------------------------------------- forge multiball

  private startMultiball(): void {
    let added = 0;
    for (const spawn of MAIN_TABLE.multiballSpawns) {
      if (this.main.balls.length >= MAX_MULTIBALL_BALLS) break;
      const ball = this.main.addBall(this.nextBallId++, spawn.x, spawn.y, spawn.vx, spawn.vy);
      ball.fromLaunch = false;
      added += 1;
    }
    this.ballSaveTimer = Math.max(this.ballSaveTimer, 6);
    this.emit({ type: 'sfx', name: 'multiball', intensity: 1 });
    this.emit({ type: 'flash', color: MAIN_TABLE.theme.accent, alpha: 0.28 });
    this.emit({ type: 'shake', amount: 14 });
    this.emit({
      type: 'burst',
      x: MAIN_CENTER_X,
      y: 1390,
      color: MAIN_TABLE.theme.accent,
      count: 36,
      kind: 'ring',
    });
    for (const spawn of MAIN_TABLE.multiballSpawns) {
      this.emit({
        type: 'burst',
        x: spawn.x,
        y: spawn.y,
        color: MAIN_TABLE.theme.accent,
        count: 12,
        kind: 'sparks',
      });
    }
    this.emit({
      type: 'banner',
      title: 'FORGE MULTIBALL',
      subtitle: added > 0 ? 'Three souls, one rite' : 'The forge is already overflowing',
      tone: 'gold',
    });
  }

  // ---------------------------------------------------------------- boss mode

  private startBoss(): void {
    const def: BossDef | null = MAIN_TABLE.boss;
    if (!def || this.boss.active || this.mode !== 'main') return;
    const tier = this.cycle - 1;
    const hp = def.baseHp + tier * def.hpPerCycle;
    const time = Math.max(def.minTime, def.baseTime - tier * def.timeDropPerCycle);
    this.boss = {
      active: true,
      hp,
      maxHp: hp,
      time,
      maxTime: time,
      invulnerable: 0.9,
      defeatCount: this.boss.defeatCount,
    };
    const col = this.main.bossCollider;
    if (col) {
      col.x = def.x;
      col.y = def.y;
      col.enabled = true;
      col.cooldown = 0.6;
      col.flash = 0;
    }
    this.main.setTargetsInBank('sigils', false);
    this.emit({ type: 'sfx', name: 'bossStart', intensity: 1 });
    this.emit({ type: 'flash', color: MAIN_TABLE.theme.danger, alpha: 0.25 });
    this.emit({ type: 'shake', amount: 11 });
    this.emit({
      type: 'banner',
      title: def.name,
      subtitle: `Boss encounter — ${hp} strikes to banish`,
      tone: 'crimson',
    });
  }

  private handleBossHit(x: number, y: number): void {
    if (!this.boss.active || this.boss.invulnerable > 0) return;
    const def = MAIN_TABLE.boss;
    if (!def) return;
    this.boss.hp = Math.max(0, this.boss.hp - 1);
    this.award(def.hitPoints, def.name, x, y - 10, MAIN_TABLE.theme.danger);
    this.emit({ type: 'sfx', name: 'bossHit', intensity: 0.95 });
    this.emit({ type: 'burst', x, y, color: MAIN_TABLE.theme.danger, count: 18, kind: 'shards' });
    this.emit({ type: 'shake', amount: 8 });
    this.emit({ type: 'flash', color: MAIN_TABLE.theme.danger, alpha: 0.14 });
    if (this.boss.hp <= 0) this.defeatBoss();
  }

  private defeatBoss(): void {
    const def = MAIN_TABLE.boss;
    if (!def) return;
    this.boss.active = false;
    this.boss.time = 0;
    this.boss.defeatCount += 1;
    const col = this.main.bossCollider;
    if (col) col.enabled = false;

    this.award(
      def.defeatPoints,
      'HOLLOW STAR BANISHED',
      def.x,
      def.y - 20,
      MAIN_TABLE.theme.accent,
    );
    this.cycle += 1;
    this.applyDifficulty();

    if (!this.extraBallAwarded) {
      this.extraBallAwarded = true;
      this.ballsLeft += 1;
      this.emit({ type: 'extra-ball', ballsLeft: this.ballsLeft });
      this.emit({ type: 'sfx', name: 'extraBall', intensity: 1 });
      this.emit({
        type: 'popup',
        x: def.x,
        y: def.y - 62,
        text: 'EXTRA BALL',
        color: '#7dffb2',
      });
    }

    this.bankResets.sigils = 1.4;
    this.emit({ type: 'sfx', name: 'bossDefeat', intensity: 1 });
    this.emit({ type: 'shake', amount: 20 });
    this.emit({ type: 'flash', color: MAIN_TABLE.theme.accent, alpha: 0.42 });
    for (let i = 0; i < 3; i += 1) {
      this.emit({
        type: 'burst',
        x: def.x + (i - 1) * 34,
        y: def.y + (i === 1 ? 12 : -6),
        color: i === 1 ? MAIN_TABLE.theme.primary : MAIN_TABLE.theme.accent,
        count: 28,
        kind: 'shards',
      });
    }
    this.emit({
      type: 'banner',
      title: 'THE HOLLOW STAR BANISHED',
      subtitle: `Cycle ${this.cycle} — the forge grows crueler`,
      tone: 'gold',
    });
  }

  private endBossByTimeout(): void {
    if (!this.boss.active) return;
    this.boss.active = false;
    this.boss.time = 0;
    this.boss.hp = 0;
    const col = this.main.bossCollider;
    if (col) col.enabled = false;
    this.bankResets.sigils = 1.5;
    this.emit({ type: 'sfx', name: 'bossEscape', intensity: 0.9 });
    this.emit({ type: 'flash', color: MAIN_TABLE.theme.primary, alpha: 0.16 });
    this.emit({
      type: 'banner',
      title: 'THE HOLLOW STAR FADES',
      subtitle: 'Time expired — relight the sigils to summon it again',
      tone: 'violet',
    });
  }

  // --------------------------------------------------------------- bonus stage

  private startBonus(): void {
    if (this.mode !== 'main' || this.status !== 'playing') return;
    this.releaseInputs();
    this.main.clearBalls();
    this.clearCreatures();
    this.scoring.resetCombo();
    this.bonus.reset();
    this.bonus.applyDifficulty(this.cycle);
    this.bonusTimer = BONUS_TABLE.bonusTime;
    this.bonusEarned = 0;
    this.bonusRecharges = [];
    this.bonusStarts += 1;
    this.tiltMeter = 0;
    this.tiltWarned = false;
    this.tilted = false;
    this.tiltDrainTimer = 0;
    this.mode = 'bonus';
    const sp = BONUS_TABLE.spawn;
    const ball = this.bonus.addBall(this.nextBallId++, sp.x, sp.y, sp.vx, sp.vy);
    ball.fromLaunch = false;
    this.emit({ type: 'mode', mode: 'bonus' });
    this.emit({ type: 'sfx', name: 'bonusStart', intensity: 1 });
    this.emit({ type: 'flash', color: BONUS_TABLE.theme.primary, alpha: 0.32 });
    this.emit({ type: 'shake', amount: 12 });
    this.emit({
      type: 'burst',
      x: 240,
      y: 200,
      color: BONUS_TABLE.theme.primary,
      count: 34,
      kind: 'ring',
    });
    this.emit({
      type: 'banner',
      title: BONUS_TABLE.name,
      subtitle: `Bonus rite — ${Math.ceil(this.bonusTimer)} seconds to raid the vault`,
      tone: 'cyan',
    });
  }

  private endBonus(reason: 'time' | 'drain' | 'tilt'): void {
    if (this.mode !== 'bonus') return;
    const earned = this.bonusEarned;
    this.bonus.clearBalls();
    this.bonus.releaseFlippers();
    this.bonusRecharges = [];
    this.bonusTimer = 0;
    this.mode = 'main';
    this.releaseInputs();
    this.resetTiltState();
    this.clearCreatures();
    this.scoring.resetCombo();
    this.bankProgress.seals = [false, false, false];
    this.main.setTargetsInBank('seals', true);

    const rs = MAIN_TABLE.returnSpawn;
    if (rs) {
      const ball = this.main.addBall(this.nextBallId++, rs.x, rs.y, rs.vx, rs.vy);
      ball.fromLaunch = false;
    }
    this.ballSaveTimer = 6;
    this.ballSaveAvailable = true;
    this.emit({ type: 'mode', mode: 'main' });
    this.emit({ type: 'sfx', name: 'bonusEnd', intensity: 1 });
    this.emit({ type: 'flash', color: BONUS_TABLE.theme.primary, alpha: 0.2 });
    this.emit({ type: 'shake', amount: 7 });
    if (rs) {
      this.emit({
        type: 'burst',
        x: rs.x,
        y: rs.y,
        color: BONUS_TABLE.theme.primary,
        count: 20,
        kind: 'ring',
      });
    }
    this.emit({
      type: 'banner',
      title: 'VAULT SEALED',
      subtitle: `${reason === 'tilt' ? 'Tilted! ' : ''}Bonus haul +${padScore(earned)}`,
      tone: 'cyan',
    });
  }

  // ---------------------------------------------------------------- ball loss

  private handleMainDrain(ballId: number): void {
    const ball = this.main.balls.find((b) => b.id === ballId);
    if (!ball) return;
    this.main.removeBall(ball);
    this.emit({
      type: 'burst',
      x: ball.x,
      y: Math.min(1760, ball.y),
      color: MAIN_TABLE.theme.secondary,
      count: 10,
      kind: 'smoke',
    });
    this.emit({ type: 'sfx', name: 'drain', intensity: 0.8 });
    if (this.status !== 'playing' || this.mode !== 'main') return;

    // Multiball continues while any ball remains.
    if (this.main.balls.length > 0) return;

    if (this.ballSaveTimer > 0 && !this.tilted) {
      this.ballSaveTimer = 0;
      this.spawnLaunchBall();
      this.ballSaveAvailable = false;
      this.emit({ type: 'sfx', name: 'ballSave', intensity: 1 });
      this.emit({ type: 'flash', color: MAIN_TABLE.theme.secondary, alpha: 0.18 });
      this.emit({
        type: 'burst',
        x: 448,
        y: 1725,
        color: MAIN_TABLE.theme.secondary,
        count: 16,
        kind: 'ring',
      });
      this.emit({
        type: 'banner',
        title: 'BALL SAVED',
        subtitle: 'The forge reclaims its due',
        tone: 'cyan',
      });
      return;
    }
    this.loseBall();
  }

  private loseBall(): void {
    if (this.status !== 'playing') return;
    const hadTilt = this.tilted;
    this.main.clearBalls();
    const eob = this.scoring.cashOutEndOfBallBonus();
    if (eob.points > 0) {
      this.emit({
        type: 'popup',
        x: MAIN_CENTER_X,
        y: 1470,
        text: `END OF BALL BONUS x${eob.multiplier}`,
        points: eob.points,
        color: MAIN_TABLE.theme.accent,
      });
      this.emit({
        type: 'burst',
        x: MAIN_CENTER_X,
        y: 1470,
        color: MAIN_TABLE.theme.accent,
        count: 18,
        kind: 'ring',
      });
    }
    this.scoring.resetCombo();

    if (this.boss.active) {
      this.boss.active = false;
      this.boss.time = 0;
      this.boss.hp = 0;
      const col = this.main.bossCollider;
      if (col) col.enabled = false;
      this.bankResets.sigils = Math.max(this.bankResets.sigils, 0);
      this.resetBank('sigils');
    }

    this.ballsLeft = Math.max(0, this.ballsLeft - 1);
    this.emit({ type: 'ball-lost', eob: eob.points, ballsLeft: this.ballsLeft });
    this.emit({ type: 'sfx', name: 'ballLost', intensity: hadTilt ? 0.7 : 1 });

    if (this.ballsLeft <= 0) {
      this.gameOver();
      return;
    }

    this.releaseInputs();
    this.resetTiltState();
    this.ballSaveTimer = 0;
    this.cacheFoundThisBall = false;
    this.spawnLaunchBall();
    this.emit({ type: 'new-ball', ballsLeft: this.ballsLeft });
    this.emit({
      type: 'banner',
      title: 'NEW BALL',
      subtitle: `${eob.points > 0 ? `Bonus +${padScore(eob.points)} · ` : ''}${this.ballsLeft} ball${this.ballsLeft === 1 ? '' : 's'} left`,
      tone: 'violet',
    });
  }

  private gameOver(): void {
    this.status = 'gameover';
    this.main.clearBalls();
    this.bonus.clearBalls();
    this.clearCreatures();
    this.releaseInputs();
    this.resetTiltState();
    this.emit({ type: 'sfx', name: 'gameOver', intensity: 1 });
    this.emit({ type: 'flash', color: MAIN_TABLE.theme.danger, alpha: 0.3 });
    this.emit({ type: 'shake', amount: 14 });
    this.emit({
      type: 'game-over',
      score: this.scoring.score,
      cycle: this.cycle,
      bossDefeats: this.boss.defeatCount,
    });
  }

  private spawnLaunchBall(): void {
    const launch = MAIN_TABLE.launch;
    const x = launch?.ballX ?? 448;
    const y = launch?.ballY ?? 1733;
    const ball = this.main.addBall(this.nextBallId++, x, y, 0, 0);
    ball.fromLaunch = false;
    this.ballSaveAvailable = true;
    this.clearCreatures();
  }

  // -------------------------------------------------------------------- tilt

  private triggerTilt(): void {
    if (this.tilted) return;
    this.tilted = true;
    this.tiltDrainTimer = TILT_DRAIN_DELAY;
    this.tiltMeter = TILT_LIMIT;
    this.ballSaveTimer = 0;
    this.releaseInputs();
    this.emit({ type: 'sfx', name: 'tilt', intensity: 1 });
    this.emit({ type: 'shake', amount: 18 });
    this.emit({ type: 'flash', color: MAIN_TABLE.theme.danger, alpha: 0.3 });
    this.emit({
      type: 'banner',
      title: 'TILT',
      subtitle: 'The table rejects your touch',
      tone: 'crimson',
    });
  }

  private performTiltPenalty(): void {
    if (this.mode === 'bonus') {
      this.endBonus('tilt');
      return;
    }
    const hadBalls = this.main.balls.length > 0;
    this.main.clearBalls();
    if (hadBalls) this.loseBall();
  }

  private resetTiltState(): void {
    this.tiltMeter = 0;
    this.tilted = false;
    this.tiltWarned = false;
    this.tiltDrainTimer = 0;
  }

  // ------------------------------------------------------ ramps / kickers / sensors

  private updateSpecialBalls(table: TableRuntime, dt: number): void {
    for (const ball of table.balls) {
      if (ball.drained) continue;
      if (ball.state === 'ramp') {
        ball.rampT += dt / Math.max(0.05, ball.rampDuration);
        ball.spin = 12;
        if (ball.rampT >= 1) {
          ball.rampT = 1;
          ball.x = ball.rampExitX;
          ball.y = ball.rampExitY;
          ball.prevX = ball.x;
          ball.prevY = ball.y;
          ball.vx = ball.rampExitVx;
          ball.vy = ball.rampExitVy;
          ball.state = 'free';
          ball.rampId = '';
          ball.stuckTime = 0;
          this.emit({
            type: 'burst',
            x: ball.x,
            y: ball.y,
            color: MAIN_TABLE.theme.secondary,
            count: 12,
            kind: 'ring',
          });
          this.emit({ type: 'shake', amount: 3 });
        } else {
          const p = samplePath(ball.rampPath, ball.rampT);
          ball.x = p.x;
          ball.y = p.y;
          ball.prevX = p.x;
          ball.prevY = p.y;
        }
      } else if (ball.state === 'held') {
        ball.heldTimer -= dt;
        ball.x = ball.holdX;
        ball.y = ball.holdY;
        ball.spin = 0;
        if (ball.heldTimer <= 0) {
          ball.state = 'free';
          ball.x = ball.holdX;
          ball.y = ball.holdY;
          ball.prevX = ball.x;
          ball.prevY = ball.y;
          ball.vx = ball.holdVx;
          ball.vy = ball.holdVy;
          ball.stuckTime = 0;
          ball.holdKickerId = '';
          this.emit({
            type: 'burst',
            x: ball.x,
            y: ball.y,
            color: MAIN_TABLE.theme.accent,
            count: 14,
            kind: 'sparks',
          });
          this.emit({ type: 'shake', amount: 5 });
        }
      }
    }
  }

  private checkMainSensors(): void {
    const launch = MAIN_TABLE.launch;
    for (const ball of this.main.balls) {
      if (ball.state !== 'free' || ball.drained) continue;

      // Skill shot: cross the top of the launch orbit at the right plunger pressure.
      if (launch && ball.fromLaunch && ball.y < launch.skillY) {
        ball.fromLaunch = false;
        if (ball.launchCharge >= launch.sweetMin && ball.launchCharge <= launch.sweetMax) {
          this.award(15000, 'SKILL SHOT', ball.x, ball.y + 30, MAIN_TABLE.theme.accent);
          this.emit({ type: 'sfx', name: 'skillshot', intensity: 1 });
          this.emit({
            type: 'burst',
            x: ball.x,
            y: ball.y,
            color: MAIN_TABLE.theme.accent,
            count: 24,
            kind: 'ring',
          });
          this.emit({ type: 'flash', color: MAIN_TABLE.theme.accent, alpha: 0.22 });
          this.emit({ type: 'shake', amount: 6 });
          this.emit({
            type: 'banner',
            title: 'SKILL SHOT',
            subtitle: 'Perfect plunger pressure +15,000',
            tone: 'gold',
          });
        }
      }

      // Hidden cache alcove on the upper-left wall.
      const cache = MAIN_TABLE.hiddenCache;
      if (
        cache &&
        !this.cacheFoundThisBall &&
        distance(ball.x, ball.y, cache.x, cache.y) < cache.r
      ) {
        this.cacheFoundThisBall = true;
        this.cacheFound = true;
        this.award(
          cache.points,
          'WHISPERED CACHE',
          ball.x + 24,
          ball.y - 10,
          MAIN_TABLE.theme.primary,
        );
        this.emit({ type: 'sfx', name: 'cache', intensity: 1 });
        this.emit({
          type: 'burst',
          x: cache.x,
          y: cache.y,
          color: MAIN_TABLE.theme.primary,
          count: 20,
          kind: 'ring',
        });
        this.emit({ type: 'shake', amount: 5 });
        this.emit({
          type: 'banner',
          title: 'SECRET CACHE FOUND',
          subtitle: 'The wall remembers +25,000',
          tone: 'violet',
        });
      }
      if (ball.state !== 'free') continue;

      // Warp Conduit ramp capture.
      for (const ramp of MAIN_TABLE.ramps) {
        const cd = this.main.rampCooldowns.get(ramp.id) ?? 0;
        if (cd > 0) continue;
        if (distance(ball.x, ball.y, ramp.entry.x, ramp.entry.y) > ramp.entryRadius) continue;
        if (ball.speed < 90) continue;
        this.enterRamp(ball, ramp);
        break;
      }
      if (ball.state !== 'free') continue;

      // Maw Kicker capture.
      for (const kicker of MAIN_TABLE.kickers) {
        const cd = this.main.kickerCooldowns.get(kicker.id) ?? 0;
        if (cd > 0) continue;
        if (distance(ball.x, ball.y, kicker.x, kicker.y) > kicker.radius) continue;
        if (ball.speed < 25) continue;
        this.captureKicker(ball, kicker);
        break;
      }
    }
  }

  private enterRamp(ball: TableRuntime['balls'][number], ramp: RampDef): void {
    ball.state = 'ramp';
    ball.rampId = ramp.id;
    ball.rampT = 0;
    ball.rampDuration = ramp.duration;
    ball.rampPath = ramp.path;
    ball.rampExitX = ramp.exit.x;
    ball.rampExitY = ramp.exit.y;
    ball.rampExitVx = ramp.exitVx;
    ball.rampExitVy = ramp.exitVy;
    ball.vx = 0;
    ball.vy = 0;
    ball.fromLaunch = false;
    ball.stuckTime = 0;
    this.main.rampCooldowns.set(ramp.id, ramp.duration + ramp.cooldown);
    this.award(
      ramp.points,
      ramp.label,
      ramp.entry.x,
      ramp.entry.y - 14,
      MAIN_TABLE.theme.secondary,
    );
    this.emit({ type: 'sfx', name: 'ramp', intensity: 0.9 });
    this.emit({
      type: 'burst',
      x: ramp.entry.x,
      y: ramp.entry.y,
      color: MAIN_TABLE.theme.secondary,
      count: 18,
      kind: 'ring',
    });
    this.emit({ type: 'shake', amount: 4 });
  }

  private captureKicker(ball: TableRuntime['balls'][number], kicker: KickerDef): void {
    ball.state = 'held';
    ball.holdX = kicker.x;
    ball.holdY = kicker.y;
    ball.holdVx = kicker.kickVx;
    ball.holdVy = kicker.kickVy;
    ball.heldTimer = kicker.holdTime;
    ball.holdKickerId = kicker.id;
    ball.x = kicker.x;
    ball.y = kicker.y;
    ball.prevX = kicker.x;
    ball.prevY = kicker.y;
    ball.vx = 0;
    ball.vy = 0;
    ball.fromLaunch = false;
    ball.stuckTime = 0;
    this.main.kickerCooldowns.set(kicker.id, kicker.holdTime + 0.65);
    this.award(kicker.points, kicker.label, kicker.x, kicker.y - 22, MAIN_TABLE.theme.accent);
    this.emit({ type: 'sfx', name: 'kicker', intensity: 0.95 });
    this.emit({
      type: 'burst',
      x: kicker.x,
      y: kicker.y,
      color: MAIN_TABLE.theme.accent,
      count: 14,
      kind: 'ring',
    });
    this.emit({ type: 'shake', amount: 5 });
  }

  // ------------------------------------------------------------ safety / stuck

  private updateStuckBalls(table: TableRuntime, dt: number): void {
    const launch = table.def.launch;
    for (const ball of table.balls) {
      if (ball.state !== 'free' || ball.drained) continue;
      const restingInLane = launch !== null && ball.x >= launch.laneMinX - 4 && ball.y > 1680;
      if (ball.speed < 24 && !ball.touchingFlipper && !restingInLane) {
        ball.stuckTime += dt;
        if (ball.stuckTime > 3) {
          const dir = ball.x < table.def.width / 2 ? 1 : -1;
          ball.vx = dir * 130;
          ball.vy = -420;
          ball.stuckTime = 0;
          this.emit({
            type: 'burst',
            x: ball.x,
            y: ball.y,
            color: table.def.theme.secondary,
            count: 8,
            kind: 'smoke',
          });
          this.emit({ type: 'sfx', name: 'nudge', intensity: 0.5 });
          this.emit({ type: 'shake', amount: 4 });
        }
      } else {
        ball.stuckTime = 0;
      }
    }
  }

  // ------------------------------------------------------------------- helpers

  private award(
    basePoints: number,
    label: string,
    x: number,
    y: number,
    color: string = MAIN_TABLE.theme.accent,
    options: { combo?: boolean; bank?: boolean } = {},
  ): { gained: number; multiplier: number } {
    const res = this.scoring.register(basePoints, options);
    this.emit({ type: 'popup', x, y, text: label, points: res.gained, color });
    return { gained: res.gained, multiplier: res.multiplier };
  }

  private emit(event: GameEvent): void {
    this.events.push(event);
  }
}

/** Re-export for tests that need a typed event with banner tone. */
export type { BannerTone, GameEvent, SfxName };
/** Table definitions are exposed for tests and tooling. */
export type { TableDefinition, CircleCollider };
