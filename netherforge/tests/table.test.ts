import { describe, expect, it } from 'vitest';
import { creaturePosition } from '../src/game/GameSession';
import { BONUS_TABLE } from '../src/game/tables/bonusTable';
import { MAIN_CENTER_X, MAIN_TABLE } from '../src/game/tables/mainTable';

const DOUBLE_CENTER = MAIN_CENTER_X * 2;

function byId<T extends { id: string }>(items: readonly T[], id: string): T {
  const found = items.find((item) => item.id === id);
  if (!found) throw new Error(`missing table feature: ${id}`);
  return found;
}

describe('main table geometry', () => {
  it('mirrors symmetric features about the lower-table centre line', () => {
    const leftWall = byId(MAIN_TABLE.segments, 'left-wall');
    const rightWall = byId(MAIN_TABLE.segments, 'right-wall');
    expect(leftWall.ax + rightWall.ax).toBe(DOUBLE_CENTER);

    const leftFunnel = byId(MAIN_TABLE.segments, 'left-funnel');
    const rightFunnel = byId(MAIN_TABLE.segments, 'right-funnel');
    expect(leftFunnel.ax + rightFunnel.ax).toBe(DOUBLE_CENTER);
    expect(leftFunnel.bx + rightFunnel.bx).toBe(DOUBLE_CENTER);
    expect(leftFunnel.by).toBe(rightFunnel.by);

    for (const [leftId, rightId] of [
      ['bumper-upper-left', 'bumper-upper-right'],
      ['bumper-low-left', 'bumper-low-right'],
    ] as const) {
      const left = byId(MAIN_TABLE.bumpers, leftId);
      const right = byId(MAIN_TABLE.bumpers, rightId);
      expect(left.x + right.x).toBe(DOUBLE_CENTER);
      expect(left.y).toBe(right.y);
      expect(left.r).toBe(right.r);
      expect(left.points).toBe(right.points);
    }
    expect(byId(MAIN_TABLE.bumpers, 'bumper-low-mid').x).toBe(MAIN_CENTER_X);

    for (const prefix of ['cinder', 'seal', 'sigil'] as const) {
      const left = byId(MAIN_TABLE.targets, `${prefix}-0`);
      const mid = byId(MAIN_TABLE.targets, `${prefix}-1`);
      const right = byId(MAIN_TABLE.targets, `${prefix}-2`);
      expect(left.x + right.x).toBe(DOUBLE_CENTER);
      expect(left.y).toBe(right.y);
      expect(left.r).toBe(right.r);
      expect(mid.x).toBe(MAIN_CENTER_X);
    }

    const slingLeft = byId(MAIN_TABLE.slings, 'sling-left');
    const slingRight = byId(MAIN_TABLE.slings, 'sling-right');
    expect(slingLeft.ax + slingRight.ax).toBe(DOUBLE_CENTER);
    expect(slingLeft.ay).toBe(slingRight.ay);
    expect(slingLeft.bx + slingRight.bx).toBe(DOUBLE_CENTER);
    expect(slingLeft.by).toBe(slingRight.by);

    for (const [leftId, rightId] of [
      ['flipper-main-left', 'flipper-main-right'],
      ['flipper-mini-left', 'flipper-mini-right'],
    ] as const) {
      const left = byId(MAIN_TABLE.flippers, leftId);
      const right = byId(MAIN_TABLE.flippers, rightId);
      expect(left.pivotX + right.pivotX).toBe(DOUBLE_CENTER);
      expect(left.pivotY).toBe(right.pivotY);
      expect(left.length).toBe(right.length);
      expect(right.restAngle).toBeCloseTo(Math.PI - left.restAngle, 9);
      expect(right.activeAngle).toBeCloseTo(Math.PI - left.activeAngle, 9);
    }

    expect(byId(MAIN_TABLE.rotors, 'rotor-wraith').x).toBe(MAIN_CENTER_X);
    expect(MAIN_TABLE.boss).not.toBeNull();
    if (!MAIN_TABLE.boss) throw new Error('missing main boss');
    expect(MAIN_TABLE.boss.x).toBe(MAIN_CENTER_X);
    expect(MAIN_TABLE.returnSpawn).not.toBeNull();
    if (!MAIN_TABLE.returnSpawn) throw new Error('missing return spawn');
    expect(MAIN_TABLE.returnSpawn.x).toBe(MAIN_CENTER_X);

    expect(MAIN_TABLE.multiballSpawns).toHaveLength(2);
    const [spawnA, spawnB] = MAIN_TABLE.multiballSpawns;
    if (!spawnA || !spawnB) throw new Error('missing multiball spawns');
    expect(spawnA.x + spawnB.x).toBe(DOUBLE_CENTER);
    expect(spawnA.y).toBe(spawnB.y);
    expect(spawnA.vx + spawnB.vx).toBe(0);
    expect(spawnA.vy).toBe(spawnB.vy);
  });

  it('equalises the left/right and inter-bumper gaps on the lower table', () => {
    const leftWall = byId(MAIN_TABLE.segments, 'left-wall').ax;
    const rightWall = byId(MAIN_TABLE.segments, 'right-wall').ax;
    const left = byId(MAIN_TABLE.bumpers, 'bumper-low-left');
    const mid = byId(MAIN_TABLE.bumpers, 'bumper-low-mid');
    const right = byId(MAIN_TABLE.bumpers, 'bumper-low-right');

    // Wall-to-bumper clearance on each side (108 units) and between neighbours (33 units).
    expect(left.x - left.r - leftWall).toBe(rightWall - right.r - right.x);
    expect(mid.x - mid.r - (left.x + left.r)).toBe(right.x - right.r - (mid.x + mid.r));
    expect(left.x - left.r - leftWall).toBe(108);
    expect(mid.x - mid.r - (left.x + left.r)).toBe(33);

    const cinderLeft = byId(MAIN_TABLE.targets, 'cinder-0');
    const cinderMid = byId(MAIN_TABLE.targets, 'cinder-1');
    const cinderRight = byId(MAIN_TABLE.targets, 'cinder-2');
    expect(cinderLeft.x - cinderLeft.r - leftWall).toBe(rightWall - cinderRight.r - cinderRight.x);
    expect(cinderMid.x - cinderMid.r - (cinderLeft.x + cinderLeft.r)).toBe(
      cinderRight.x - cinderRight.r - (cinderMid.x + cinderMid.r),
    );

    const slingLeft = byId(MAIN_TABLE.slings, 'sling-left');
    const slingRight = byId(MAIN_TABLE.slings, 'sling-right');
    expect(slingLeft.ax - leftWall).toBe(rightWall - slingRight.ax);
    expect(slingLeft.bx - leftWall).toBe(rightWall - slingRight.bx);

    const funnelLeft = byId(MAIN_TABLE.segments, 'left-funnel');
    const funnelRight = byId(MAIN_TABLE.segments, 'right-funnel');
    expect(funnelLeft.bx - leftWall).toBe(rightWall - funnelRight.bx);
  });
});

describe('bonus table geometry', () => {
  it('mirrors the vault outlanes and seats the flippers below the funnel lips', () => {
    const leftFunnel = byId(BONUS_TABLE.segments, 'vault-funnel-left');
    const rightFunnel = byId(BONUS_TABLE.segments, 'vault-funnel-right');
    expect(leftFunnel.ax + rightFunnel.ax).toBe(BONUS_TABLE.width);
    expect(leftFunnel.bx + rightFunnel.bx).toBe(BONUS_TABLE.width);
    expect(leftFunnel.ay).toBe(rightFunnel.ay);
    expect(leftFunnel.by).toBe(rightFunnel.by);

    const left = byId(BONUS_TABLE.flippers, 'vault-flipper-left');
    const right = byId(BONUS_TABLE.flippers, 'vault-flipper-right');
    expect(left.pivotX + right.pivotX).toBe(BONUS_TABLE.width);
    expect(left.pivotY).toBe(right.pivotY);
    expect(left.length).toBe(right.length);
    expect(right.restAngle).toBeCloseTo(Math.PI - left.restAngle, 9);
    expect(right.activeAngle).toBeCloseTo(Math.PI - left.activeAngle, 9);
    // The pivot sits below the funnel lip so an outlane ball rolls off and drains
    // instead of wedging in the pocket behind the bat base.
    expect(left.pivotY - leftFunnel.by).toBeGreaterThanOrEqual(16);
  });
});

describe('imp definitions', () => {
  it('defines distinct original species that stay inside the playfield', () => {
    const defs = MAIN_TABLE.creatures;
    expect(defs.length).toBeGreaterThanOrEqual(2);
    expect(new Set(defs.map((d) => d.id)).size).toBe(defs.length);
    expect(new Set(defs.map((d) => d.kind))).toEqual(new Set(['pyre-imp', 'veil-imp']));
    expect(BONUS_TABLE.creatures).toEqual([]);

    const leftWall = byId(MAIN_TABLE.segments, 'left-wall').ax;
    const rightWall = byId(MAIN_TABLE.segments, 'right-wall').ax;
    for (const def of defs) {
      expect(def.x).toBe(MAIN_CENTER_X);
      expect(def.points).toBeGreaterThan(0);
      expect(def.lifetime).toBeGreaterThan(0);
      expect(def.speed).toBeGreaterThan(0);
      expect(def.patrolX).toBeGreaterThan(0);
      expect(def.patrolY).toBeGreaterThan(0);
      expect(def.radius).toBeGreaterThan(0);

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let age = 0; age <= def.lifetime; age += 0.2) {
        const p = creaturePosition(def, age);
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      }
      expect(minX - def.radius).toBeGreaterThanOrEqual(leftWall);
      expect(maxX + def.radius).toBeLessThanOrEqual(rightWall);
      expect(minY - def.radius).toBeGreaterThan(60);
      expect(maxY + def.radius).toBeLessThan(1690);
    }
  });
});
