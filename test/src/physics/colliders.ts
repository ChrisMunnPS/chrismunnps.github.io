export type ColliderKind = 'wall' | 'sling' | 'bumper' | 'target' | 'post' | 'boss';

interface ColliderBase {
  id: string;
  kind: ColliderKind;
  enabled: boolean;
  /** Seconds until this collider can next trigger a gameplay hit. */
  cooldown: number;
  /** Visual pulse, 1 right after a hit and decaying to 0. */
  flash: number;
  restitution: number;
  friction: number;
}

export interface SegmentCollider extends ColliderBase {
  shape: 'segment';
  ax: number;
  ay: number;
  bx: number;
  by: number;
  /** Outward kick applied to the ball when `kind === 'sling'`. */
  kick: number;
}

export interface CircleCollider extends ColliderBase {
  shape: 'circle';
  x: number;
  y: number;
  r: number;
  kick: number;
  baseKick: number;
}

export type Collider = SegmentCollider | CircleCollider;

export interface SegmentInit {
  id: string;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  kind?: 'wall' | 'sling';
  restitution?: number;
  friction?: number;
  kick?: number;
}

export interface CircleInit {
  id: string;
  x: number;
  y: number;
  r: number;
  kind: 'bumper' | 'target' | 'post' | 'boss';
  restitution?: number;
  friction?: number;
  kick?: number;
  enabled?: boolean;
}

export function makeSegment(init: SegmentInit): SegmentCollider {
  return {
    shape: 'segment',
    id: init.id,
    kind: init.kind ?? 'wall',
    ax: init.ax,
    ay: init.ay,
    bx: init.bx,
    by: init.by,
    enabled: true,
    cooldown: 0,
    flash: 0,
    restitution: init.restitution ?? 0.38,
    friction: init.friction ?? 0.04,
    kick: init.kick ?? 0,
  };
}

export function makeCircle(init: CircleInit): CircleCollider {
  return {
    shape: 'circle',
    id: init.id,
    kind: init.kind,
    x: init.x,
    y: init.y,
    r: init.r,
    enabled: init.enabled ?? true,
    cooldown: 0,
    flash: 0,
    restitution: init.restitution ?? (init.kind === 'post' ? 0.72 : 0.45),
    friction: init.friction ?? 0.03,
    kick: init.kick ?? 0,
    baseKick: init.kick ?? 0,
  };
}
