export interface Point {
  x: number;
  y: number;
}

export type BankId = 'cinder' | 'seals' | 'sigils' | 'vault';

export interface SegmentDef {
  id: string;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  restitution?: number;
  friction?: number;
  /** Purely visual styling hint for the static art pass. */
  rail?: boolean;
}

export interface SlingDef {
  id: string;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  kick: number;
  points: number;
  label: string;
}

export interface BumperDef {
  id: string;
  x: number;
  y: number;
  r: number;
  kick: number;
  points: number;
  label: string;
}

export interface PostDef {
  id: string;
  x: number;
  y: number;
  r: number;
}

export interface TargetDef {
  id: string;
  x: number;
  y: number;
  r: number;
  bank: BankId;
  index: number;
  points: number;
  label: string;
  kick?: number;
}

export interface FlipperDef {
  id: string;
  side: 'left' | 'right';
  pivotX: number;
  pivotY: number;
  length: number;
  radius: number;
  restAngle: number;
  activeAngle: number;
  angularSpeed: number;
}

export interface RotorDef {
  id: string;
  x: number;
  y: number;
  armLength: number;
  armRadius: number;
  angularSpeed: number;
  arms: number;
}

export interface RampDef {
  id: string;
  label: string;
  entry: Point;
  entryRadius: number;
  path: Point[];
  exit: Point;
  exitVx: number;
  exitVy: number;
  duration: number;
  points: number;
  cooldown: number;
}

export interface KickerDef {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  holdTime: number;
  kickVx: number;
  kickVy: number;
  points: number;
}

export interface BossDef {
  id: string;
  name: string;
  x: number;
  y: number;
  r: number;
  motionX: number;
  motionY: number;
  kick: number;
  hitPoints: number;
  defeatPoints: number;
  baseHp: number;
  hpPerCycle: number;
  baseTime: number;
  timeDropPerCycle: number;
  minTime: number;
}

export interface LaunchDef {
  ballX: number;
  ballY: number;
  laneMinX: number;
  laneMaxX: number;
  minSpeed: number;
  maxSpeed: number;
  sweetMin: number;
  sweetMax: number;
  /** Ball above this y while still flagged as launched triggers the skill shot check. */
  skillY: number;
}

export interface SpawnDef {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface CacheDef {
  x: number;
  y: number;
  r: number;
  points: number;
}

export type CreatureKind = 'pyre-imp' | 'veil-imp';

/** A roaming imp that haunts one zone of the playfield. */
export interface CreatureDef {
  id: string;
  kind: CreatureKind;
  name: string;
  /** Anchor of the patrol loop. */
  x: number;
  y: number;
  /** Half-amplitude of the horizontal and vertical patrol movement. */
  patrolX: number;
  patrolY: number;
  /** Patrol angular speed in radians per second. */
  speed: number;
  /** Touch radius in table units; the ball radius is added by the rules. */
  radius: number;
  points: number;
  /** Seconds the imp stays on the table before slipping away. */
  lifetime: number;
  /** Patrol phase offset in radians. */
  phase: number;
}

export interface TableTheme {
  bgTop: string;
  bgBottom: string;
  primary: string;
  secondary: string;
  accent: string;
  wall: string;
  wallEdge: string;
  danger: string;
}

export interface TableDefinition {
  id: 'main' | 'vault';
  name: string;
  subtitle: string;
  width: number;
  height: number;
  viewHeight: number;
  cameraMaxY: number;
  gravity: number;
  drainY: number;
  segments: SegmentDef[];
  slings: SlingDef[];
  bumpers: BumperDef[];
  posts: PostDef[];
  targets: TargetDef[];
  flippers: FlipperDef[];
  rotors: RotorDef[];
  ramps: RampDef[];
  kickers: KickerDef[];
  boss: BossDef | null;
  launch: LaunchDef | null;
  spawn: SpawnDef;
  returnSpawn: SpawnDef | null;
  multiballSpawns: SpawnDef[];
  hiddenCache: CacheDef | null;
  creatures: CreatureDef[];
  bonusTime: number;
  theme: TableTheme;
}
