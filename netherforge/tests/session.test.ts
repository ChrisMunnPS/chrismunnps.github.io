import { describe, expect, it } from 'vitest';
import {
  GameSession,
  creatureColor,
  creaturePosition,
  sanitizeSavedRun,
  type GameEvent,
  type SavedRun,
} from '../src/game/GameSession';
import { BONUS_TABLE } from '../src/game/tables/bonusTable';
import { MAIN_CENTER_X, MAIN_TABLE } from '../src/game/tables/mainTable';
import type { PhysicsEvent } from '../src/physics/World';

const DT = 1 / 240;

interface SessionSecrets {
  handleMainTarget(id: string): void;
  handleBossHit(x: number, y: number): void;
  handleMainDrain(ballId: number): void;
  handleBonusPhysicsEvent(event: PhysicsEvent): void;
  bankResets: Record<'cinder' | 'sigils', number>;
  ballSaveAvailable: boolean;
}

function secrets(session: GameSession): SessionSecrets {
  return session as unknown as SessionSecrets;
}

function newGame(): GameSession {
  const session = new GameSession();
  session.newGame();
  return session;
}

/** Advances the simulation by whole 240 Hz steps. `beforeStep` runs before each step. */
function advance(session: GameSession, seconds: number, beforeStep?: (step: number) => void): void {
  const steps = Math.round(seconds / DT);
  for (let i = 0; i < steps; i += 1) {
    beforeStep?.(i);
    session.step(DT);
  }
}

function drainEvents(session: GameSession): GameEvent[] {
  return session.drainEvents();
}

function banners(events: GameEvent[]): string[] {
  return events
    .filter((e): e is Extract<GameEvent, { type: 'banner' }> => e.type === 'banner')
    .map((e) => e.title);
}

function hitTarget(session: GameSession, id: string): void {
  secrets(session).handleMainTarget(id);
}

function hitBank(session: GameSession, bank: 'cinder' | 'seals' | 'sigils'): void {
  const prefix = bank === 'cinder' ? 'cinder' : bank === 'seals' ? 'seal' : 'sigil';
  for (const i of [0, 1, 2]) hitTarget(session, `${prefix}-${i}`);
}

function drainOnlyBall(session: GameSession): void {
  const ball = session.main.balls[0];
  if (!ball) throw new Error('expected a ball on the main table');
  secrets(session).handleMainDrain(ball.id);
}

function triggerMultiball(session: GameSession): void {
  for (let round = 0; round < 3; round += 1) {
    hitBank(session, 'cinder');
    if (round < 2) advance(session, 2.3);
  }
}

function enterBonus(): GameSession {
  const session = newGame();
  hitBank(session, 'seals');
  return session;
}

function validRun(overrides: Partial<SavedRun> = {}): SavedRun {
  return {
    version: 1,
    score: 12340,
    ballsLeft: 2,
    cycle: 1,
    cinder: [true, false, false],
    seals: [false, true, false],
    sigils: [false, false, true],
    cinderCharges: 1,
    cacheFound: false,
    bossDefeats: 0,
    extraBallAwarded: false,
    bestCombo: 4,
    bonusBank: 800,
    ...overrides,
  };
}

/** Parks a ball in a non-simulated state so timers can be tested in isolation. */
function freezeMainBall(session: GameSession): void {
  const ball = session.main.balls[0];
  if (!ball) throw new Error('expected a ball on the main table');
  ball.holdX = ball.x;
  ball.holdY = ball.y;
  ball.heldTimer = 999;
  ball.state = 'held';
}

describe('session lifecycle', () => {
  it('starts idle and ignores gameplay commands before a game begins', () => {
    const session = new GameSession();
    expect(session.status).toBe('idle');
    expect(session.mode).toBe('main');
    expect(session.ballsLeft).toBe(0);
    expect(session.cycle).toBe(1);
    expect(session.launch(0.5)).toBe(false);
    expect(session.nudge('left')).toBe(false);
    session.setFlipper('left', true);
    session.step(DT);
    expect(session.main.balls).toHaveLength(0);
    expect(session.getHud().status).toBe('idle');
    expect(session.activeTable).toBe(session.main);
    expect(session.desiredMusicTrack).toBe('main');
  });

  it('newGame sets up three balls, a launch-lane ball and the opening banner', () => {
    const session = newGame();
    expect(session.status).toBe('playing');
    expect(session.mode).toBe('main');
    expect(session.ballsLeft).toBe(3);
    expect(session.cycle).toBe(1);
    expect(session.main.balls).toHaveLength(1);
    const ball = session.main.balls[0]!;
    expect(ball.x).toBe(448);
    expect(ball.y).toBe(1733);
    expect(session.awaitingLaunch).toBe(true);
    expect(session.getHud()).toMatchObject({
      status: 'playing',
      mode: 'main',
      score: 0,
      ballsLeft: 3,
      cycle: 1,
      multiplier: 1,
      comboHits: 0,
      awaitingLaunch: true,
      isMultiball: false,
      ballSaveSeconds: 0,
      tilted: false,
      bossDefeats: 0,
      cacheFound: false,
    });
    expect(session.desiredMusicTrack).toBe('main');
    const events = drainEvents(session);
    expect(banners(events)).toEqual(['RITE BEGINS']);
    expect(events.some((e) => e.type === 'flash')).toBe(true);
  });

  it('returns HUD snapshots that cannot mutate session state', () => {
    const session = newGame();
    hitTarget(session, 'cinder-0');
    const hud = session.getHud();
    hud.cinder[0] = false;
    hud.cinder[1] = true;
    hud.boss.hp = 99;
    expect(session.bankProgress.cinder).toEqual([true, false, false]);
    expect(session.boss.hp).toBe(0);
    expect(session.getHud().cinder).toEqual([true, false, false]);
  });

  it('newGame wipes every trace of the previous game', () => {
    const session = newGame();
    hitBank(session, 'cinder');
    hitBank(session, 'sigils');
    hitTarget(session, 'seal-0');
    session.launch(0.65);
    drainOnlyBall(session);
    session.ballsLeft = 1;
    session.cycle = 4;
    expect(session.scoring.score).toBeGreaterThan(0);

    session.newGame();
    expect(session.status).toBe('playing');
    expect(session.mode).toBe('main');
    expect(session.scoring.score).toBe(0);
    expect(session.scoring.bonusBank).toBe(0);
    expect(session.ballsLeft).toBe(3);
    expect(session.cycle).toBe(1);
    expect(session.cinderCharges).toBe(0);
    expect(session.bankProgress.cinder).toEqual([false, false, false]);
    expect(session.bankProgress.seals).toEqual([false, false, false]);
    expect(session.bankProgress.sigils).toEqual([false, false, false]);
    expect(session.boss).toMatchObject({ active: false, hp: 0, defeatCount: 0 });
    expect(session.bonusTimer).toBe(0);
    expect(session.main.balls).toHaveLength(1);
    expect(session.awaitingLaunch).toBe(true);
    expect(secrets(session).ballSaveAvailable).toBe(true);
    for (const id of ['cinder-0', 'seal-0', 'sigil-0']) {
      expect(session.main.targetCollider(id)?.enabled).toBe(true);
    }
  });
});

describe('launching and the skill shot', () => {
  it('computes launch speed from charge and clamps out-of-range values', () => {
    const launch = MAIN_TABLE.launch!;
    const cases: [number, number, number][] = [
      [0, launch.minSpeed, 0],
      [0.65, launch.minSpeed + (launch.maxSpeed - launch.minSpeed) * 0.65, 0.65],
      [1, launch.maxSpeed, 1],
      [5, launch.maxSpeed, 1],
      [-2, launch.minSpeed, 0],
    ];
    for (const [charge, speed, stored] of cases) {
      const session = newGame();
      drainEvents(session);
      expect(session.launch(charge)).toBe(true);
      const ball = session.main.balls[0]!;
      expect(ball.vy).toBeCloseTo(-speed, 6);
      expect(ball.vx).toBe(0);
      expect(ball.x).toBe(448);
      expect(ball.y).toBeLessThanOrEqual(1733);
      expect(ball.fromLaunch).toBe(true);
      expect(ball.launchCharge).toBe(stored);
      expect(session.ballSaveTimer).toBe(8);
      // The plunger can only fire once per resting ball.
      expect(session.launch(0.5)).toBe(false);
      const events = drainEvents(session);
      expect(events.some((e) => e.type === 'sfx' && e.name === 'launch')).toBe(true);
      expect(events.some((e) => e.type === 'burst')).toBe(true);
      expect(events.some((e) => e.type === 'shake')).toBe(true);
    }
  });

  it('cannot launch while the ball is already in play', () => {
    const session = newGame();
    session.launch(0.65);
    advance(session, 0.4);
    expect(session.awaitingLaunch).toBe(false);
    expect(session.launch(0.65)).toBe(false);
  });

  it('awards the skill shot only for plunger charges inside the sweet range', () => {
    for (const charge of [0.5, 0.65, 0.78]) {
      const session = newGame();
      drainEvents(session);
      session.launch(charge);
      const seen: GameEvent[] = [];
      let elapsed = 0;
      while (elapsed < 3 && !seen.some((e) => e.type === 'banner' && e.title === 'SKILL SHOT')) {
        session.step(DT);
        elapsed += DT;
        seen.push(...drainEvents(session));
      }
      expect(banners(seen), `charge ${charge}`).toContain('SKILL SHOT');
      const shot = seen.find(
        (e): e is Extract<GameEvent, { type: 'popup' }> =>
          e.type === 'popup' && e.text === 'SKILL SHOT',
      );
      expect(shot?.points, `charge ${charge}`).toBe(15000);
      expect(seen.some((e) => e.type === 'sfx' && e.name === 'skillshot')).toBe(true);
    }
  });

  it('does not award the skill shot outside the sweet range', () => {
    for (const charge of [0, 0.25, 0.49, 0.79, 0.9, 1]) {
      const session = newGame();
      drainEvents(session);
      session.launch(charge);
      let sawSkillShot = false;
      advance(session, 3, () => {
        for (const e of drainEvents(session)) {
          if (e.type === 'banner' && e.title === 'SKILL SHOT') sawSkillShot = true;
        }
      });
      expect(sawSkillShot, `charge ${charge}`).toBe(false);
    }
  });

  it('lets a well-judged launch discover the hidden cache once per ball', () => {
    const session = newGame();
    drainEvents(session);
    session.launch(0.65);
    const seen: GameEvent[] = [];
    advance(session, 6, () => {
      seen.push(...drainEvents(session));
    });
    expect(session.cacheFound).toBe(true);
    expect(session.cacheFoundThisBall).toBe(true);
    const cachePopups = seen.filter(
      (e): e is Extract<GameEvent, { type: 'popup' }> =>
        e.type === 'popup' && e.text === 'WHISPERED CACHE',
    );
    expect(cachePopups).toHaveLength(1);
    expect(cachePopups[0]!.points).toBeGreaterThanOrEqual(25000);
    expect(banners(seen)).toContain('SECRET CACHE FOUND');
    expect(seen.some((e) => e.type === 'sfx' && e.name === 'cache')).toBe(true);
  });
});

describe('drains, ball save and the end-of-ball bonus', () => {
  it('saves a drained ball while the ball-save window is active', () => {
    const session = newGame();
    session.launch(0.65);
    drainEvents(session);
    const first = session.main.balls[0]!;
    secrets(session).handleMainDrain(first.id);

    expect(session.ballsLeft).toBe(3);
    expect(session.main.balls).toHaveLength(1);
    const replacement = session.main.balls[0]!;
    expect(replacement).not.toBe(first);
    expect(replacement.x).toBe(448);
    expect(replacement.y).toBe(1733);
    expect(session.awaitingLaunch).toBe(true);
    expect(session.ballSaveTimer).toBe(0);
    const events = drainEvents(session);
    expect(banners(events)).toContain('BALL SAVED');
    expect(events.some((e) => e.type === 'sfx' && e.name === 'ballSave')).toBe(true);
    expect(events.some((e) => e.type === 'ball-lost')).toBe(false);
  });

  it('grants at most one save per launched ball', () => {
    const session = newGame();
    // First ball: saved once, and launching the replacement does not re-arm the save.
    session.launch(0.65);
    expect(session.ballSaveTimer).toBe(8);
    drainOnlyBall(session);
    expect(session.ballsLeft).toBe(3);
    expect(session.ballSaveTimer).toBe(0);
    expect(session.launch(0.65)).toBe(true);
    expect(session.ballSaveTimer).toBe(0);
    drainOnlyBall(session);
    expect(session.ballsLeft).toBe(2);
    expect(session.awaitingLaunch).toBe(true);

    // Second ball: the launch arms a fresh save again.
    expect(session.launch(0.65)).toBe(true);
    expect(session.ballSaveTimer).toBe(8);
    drainOnlyBall(session);
    expect(session.ballsLeft).toBe(2);
    session.launch(0.65);
    drainOnlyBall(session);
    expect(session.ballsLeft).toBe(1);
  });

  it('does not save a ball that drains without ever being launched', () => {
    const session = newGame();
    drainOnlyBall(session);
    expect(session.ballsLeft).toBe(2);
    expect(session.awaitingLaunch).toBe(true);
  });

  it('expires the ball-save window after eight seconds of play', () => {
    const session = newGame();
    session.launch(0.65);
    const ball = session.main.balls[0]!;
    freezeMainBall(session);
    advance(session, 7.5);
    expect(session.ballSaveTimer).toBeGreaterThan(0.3);
    expect(session.ballSaveTimer).toBeLessThan(0.7);
    advance(session, 0.7);
    expect(session.ballSaveTimer).toBe(0);
    ball.state = 'free';
    secrets(session).handleMainDrain(ball.id);
    expect(session.ballsLeft).toBe(2);
  });

  it('cashes out the end-of-ball bonus and serves the next ball', () => {
    const session = newGame();
    hitTarget(session, 'cinder-0');
    drainOnlyBall(session);
    const events = drainEvents(session);
    expect(events.find((e) => e.type === 'ball-lost')).toEqual({
      type: 'ball-lost',
      eob: 500,
      ballsLeft: 2,
    });
    expect(session.scoring.score).toBe(1000);
    expect(session.scoring.bonusBank).toBe(0);
    expect(session.ballsLeft).toBe(2);
    expect(events.find((e) => e.type === 'new-ball')).toEqual({ type: 'new-ball', ballsLeft: 2 });
    expect(banners(events)).toContain('NEW BALL');
    expect(
      events.some(
        (e) => e.type === 'popup' && e.text === 'END OF BALL BONUS x1' && e.points === 500,
      ),
    ).toBe(true);
    expect(events.some((e) => e.type === 'banner' && e.subtitle?.includes('Bonus +500'))).toBe(
      true,
    );
    expect(session.main.balls).toHaveLength(1);
    expect(session.awaitingLaunch).toBe(true);
  });

  it('ends the game when the final ball drains', () => {
    const session = newGame();
    drainOnlyBall(session);
    drainOnlyBall(session);
    expect(session.ballsLeft).toBe(1);
    expect(session.status).toBe('playing');
    drainEvents(session);

    drainOnlyBall(session);
    const events = drainEvents(session);
    expect(session.status).toBe('gameover');
    expect(session.ballsLeft).toBe(0);
    expect(events.find((e) => e.type === 'game-over')).toEqual({
      type: 'game-over',
      score: session.scoring.score,
      cycle: 1,
      bossDefeats: 0,
    });
    expect(events.some((e) => e.type === 'ball-lost' && e.ballsLeft === 0)).toBe(true);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'gameOver')).toBe(true);
    expect(events.some((e) => e.type === 'new-ball')).toBe(false);
    expect(session.main.balls).toHaveLength(0);
    expect(session.desiredMusicTrack).toBe('gameover');

    // A finished game ignores further simulation and commands.
    const elapsed = session.elapsed;
    session.step(DT);
    expect(session.elapsed).toBe(elapsed);
    expect(session.launch(0.5)).toBe(false);
    expect(session.nudge('left')).toBe(false);
    expect(session.getHud().status).toBe('gameover');
  });
});

describe('Cinder bank and forge multiball', () => {
  it('charges the Cinder bank, recharges it on a timer and starts multiball on the third charge', () => {
    const session = newGame();
    const sec = secrets(session);

    hitTarget(session, 'cinder-0');
    expect(session.bankProgress.cinder).toEqual([true, false, false]);
    expect(session.main.targetCollider('cinder-0')?.enabled).toBe(false);
    expect(session.main.targetCollider('cinder-1')?.enabled).toBe(true);

    // Re-hitting a collected target does nothing.
    drainEvents(session);
    hitTarget(session, 'cinder-0');
    expect(session.bankProgress.cinder).toEqual([true, false, false]);
    expect(drainEvents(session)).toEqual([]);

    hitTarget(session, 'cinder-1');
    hitTarget(session, 'cinder-2');
    expect(session.bankProgress.cinder).toEqual([true, true, true]);
    expect(session.cinderCharges).toBe(1);
    // 500 + 500 + 1000 (x2 on the third hit) + 5000 (x2 bank award).
    expect(session.scoring.score).toBe(7000);
    let events = drainEvents(session);
    expect(banners(events)).toContain('CINDER BANK COMPLETE');
    expect(events.some((e) => e.type === 'banner' && e.subtitle === 'Forge charge 1 of 3')).toBe(
      true,
    );
    expect(
      events.some((e) => e.type === 'popup' && e.text === 'CINDER BANK' && e.points === 5000),
    ).toBe(true);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'bankComplete')).toBe(true);
    expect(session.desiredMusicTrack).toBe('main');

    // Cycle 1 banks reset after 2.2 seconds.
    expect(sec.bankResets.cinder).toBeCloseTo(2.2, 6);
    advance(session, 2.0);
    expect(session.bankProgress.cinder).toEqual([true, true, true]);
    expect(session.awaitingLaunch).toBe(true);
    advance(session, 0.25);
    expect(session.bankProgress.cinder).toEqual([false, false, false]);
    for (const i of [0, 1, 2]) {
      expect(session.main.targetCollider(`cinder-${i}`)?.enabled).toBe(true);
    }

    // Second charge.
    hitBank(session, 'cinder');
    expect(session.cinderCharges).toBe(2);
    expect(session.isMultiball).toBe(false);
    expect(session.main.balls).toHaveLength(1);
    advance(session, 2.3);
    expect(session.bankProgress.cinder).toEqual([false, false, false]);

    // Third charge fires the forge multiball.
    drainEvents(session);
    hitBank(session, 'cinder');
    events = drainEvents(session);
    expect(session.cinderCharges).toBe(0);
    expect(session.main.balls).toHaveLength(3);
    expect(session.isMultiball).toBe(true);
    expect(session.desiredMusicTrack).toBe('intense');
    expect(banners(events)).toContain('FORGE MULTIBALL');
    expect(events.some((e) => e.type === 'sfx' && e.name === 'multiball')).toBe(true);
    expect(session.ballSaveTimer).toBeGreaterThan(0);
    expect(session.getHud().isMultiball).toBe(true);
  });

  it('shortens the bank reset delay on later cycles', () => {
    const session = new GameSession();
    session.continueGame(validRun({ cycle: 3, cinder: [false, false, false] }));
    drainEvents(session);
    hitBank(session, 'cinder');
    const sec = secrets(session);
    // 2.2 - (cycle - 1) * 0.2 = 1.8 seconds at cycle 3.
    expect(sec.bankResets.cinder).toBeCloseTo(1.8, 6);
    advance(session, 1.6);
    expect(session.bankProgress.cinder).toEqual([true, true, true]);
    advance(session, 0.3);
    expect(session.bankProgress.cinder).toEqual([false, false, false]);
  });

  it('never exceeds the reset delay floor of 0.9 seconds', () => {
    const session = new GameSession();
    session.continueGame(validRun({ cycle: 40, cinder: [false, false, false] }));
    drainEvents(session);
    hitBank(session, 'cinder');
    expect(secrets(session).bankResets.cinder).toBeCloseTo(0.9, 6);
  });

  it('keeps multiball alive while any ball remains and only charges a loss on the last ball', () => {
    const session = newGame();
    triggerMultiball(session);
    expect(session.main.balls).toHaveLength(3);
    const ids = session.main.balls.map((b) => b.id);
    drainEvents(session);

    secrets(session).handleMainDrain(ids[0]!);
    expect(session.main.balls).toHaveLength(2);
    expect(session.ballsLeft).toBe(3);
    expect(session.status).toBe('playing');
    expect(drainEvents(session).some((e) => e.type === 'ball-lost')).toBe(false);

    secrets(session).handleMainDrain(ids[1]!);
    expect(session.main.balls).toHaveLength(1);
    expect(session.ballsLeft).toBe(3);

    // The last ball drains while the multiball ball-save is still running.
    secrets(session).handleMainDrain(ids[2]!);
    expect(session.ballsLeft).toBe(3);
    expect(session.awaitingLaunch).toBe(true);
    expect(banners(drainEvents(session))).toContain('BALL SAVED');

    // The saved replacement does not get another save.
    drainOnlyBall(session);
    expect(session.ballsLeft).toBe(2);
  });
});

describe('Eclipse Seals and the bonus stage', () => {
  it('completes the Eclipse Seals to enter the bonus stage', () => {
    const session = newGame();
    hitTarget(session, 'seal-0');
    hitTarget(session, 'seal-1');
    expect(session.mode).toBe('main');
    hitTarget(session, 'seal-2');

    expect(session.mode).toBe('bonus');
    expect(session.bonusTimer).toBe(BONUS_TABLE.bonusTime);
    expect(session.bonusTimer).toBe(22);
    expect(session.bonusStarts).toBe(1);
    expect(session.main.balls).toHaveLength(0);
    expect(session.bonus.balls).toHaveLength(1);
    expect(session.activeTable).toBe(session.bonus);
    expect(session.desiredMusicTrack).toBe('bonus');
    expect(session.getHud().mode).toBe('bonus');
    expect(Array.from(session.bankProgress.seals)).toEqual([true, true, true]);
    // 1000 + 1000 + 2000 (x2) + 10000 (x2 gate award).
    expect(session.scoring.score).toBe(14000);
    expect(session.scoring.bonusBank).toBe(8000);

    const events = drainEvents(session);
    expect(events.some((e) => e.type === 'mode' && e.mode === 'bonus')).toBe(true);
    expect(
      events.some((e) => e.type === 'popup' && e.text === 'ECLIPSE GATE' && e.points === 10000),
    ).toBe(true);
    expect(banners(events)).toContain(BONUS_TABLE.name);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'bonusStart')).toBe(true);
    expect(session.main.targetCollider('seal-0')?.enabled).toBe(false);
  });

  it('ends the bonus stage when its timer runs out and returns the ball to the main table', () => {
    const session = enterBonus();
    drainEvents(session);
    session.bonus.clearBalls();
    advance(session, 21.5);
    expect(session.mode).toBe('bonus');
    expect(session.bonusTimer).toBeCloseTo(0.5, 5);

    // Step until the exact frame the timer expires, then inspect the hand-off.
    let steps = 0;
    while (session.mode === 'bonus' && steps < 200) {
      session.step(DT);
      steps += 1;
    }
    expect(session.mode).toBe('main');
    expect(steps).toBeGreaterThan(100);
    expect(steps).toBeLessThanOrEqual(121);
    expect(session.bonusTimer).toBe(0);
    expect(session.bonus.balls).toHaveLength(0);
    expect(session.main.balls).toHaveLength(1);
    const ball = session.main.balls[0]!;
    expect(ball.x).toBe(MAIN_CENTER_X);
    expect(ball.y).toBe(1460);
    expect(session.ballSaveTimer).toBe(6);
    expect(Array.from(session.bankProgress.seals)).toEqual([false, false, false]);
    for (const i of [0, 1, 2]) {
      expect(session.main.targetCollider(`seal-${i}`)?.enabled).toBe(true);
    }
    expect(session.ballsLeft).toBe(3);
    expect(session.activeTable).toBe(session.main);
    expect(session.desiredMusicTrack).toBe('main');

    const events = drainEvents(session);
    expect(events.some((e) => e.type === 'mode' && e.mode === 'main')).toBe(true);
    expect(banners(events)).toContain('VAULT SEALED');
    expect(events.some((e) => e.type === 'banner' && e.subtitle === 'Bonus haul +0')).toBe(true);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'bonusEnd')).toBe(true);
  });

  it('ends the bonus early on a drain without costing a ball and keeps the haul', () => {
    const session = enterBonus();
    const bonusBallId = session.bonus.balls[0]!.id;
    secrets(session).handleBonusPhysicsEvent({
      type: 'hit',
      kind: 'bumper',
      colliderId: 'vault-core',
      x: 240,
      y: 265,
      speed: 500,
      ballId: bonusBallId,
    });
    expect(session.bonusEarned).toBe(2500);
    expect(session.scoring.score).toBe(16500);
    expect(session.scoring.bonusBank).toBe(8000);
    drainEvents(session);

    session.bonus.clearBalls();
    session.bonus.addBall(999, 240, 795, 0, 100);
    advance(session, 0.05);

    expect(session.mode).toBe('main');
    expect(session.ballsLeft).toBe(3);
    expect(session.main.balls).toHaveLength(1);
    expect(session.bonusEarned).toBe(2500);
    expect(session.scoring.bonusBank).toBe(8000);
    expect(session.scoring.score).toBe(16500);
    const events = drainEvents(session);
    expect(
      events.some(
        (e) =>
          e.type === 'banner' && e.title === 'VAULT SEALED' && e.subtitle === 'Bonus haul +2,500',
      ),
    ).toBe(true);
  });

  it('scores vault targets, bumpers and slings without feeding the end-of-ball bank', () => {
    const session = enterBonus();
    const ballId = session.bonus.balls[0]!.id;
    const sec = secrets(session);

    sec.handleBonusPhysicsEvent({
      type: 'hit',
      kind: 'target',
      colliderId: 'shard-0',
      x: 76,
      y: 492,
      speed: 300,
      ballId,
    });
    expect(session.bonusEarned).toBe(1500);
    expect(session.bonus.targetCollider('shard-0')?.enabled).toBe(false);
    expect(session.scoring.bonusBank).toBe(8000);

    // Park the live ball so only the recharge timer moves.
    const live = session.bonus.balls[0]!;
    live.state = 'held';
    live.heldTimer = 999;
    advance(session, 1.4);
    expect(session.bonus.targetCollider('shard-0')?.enabled).toBe(false);
    advance(session, 0.2);
    expect(session.bonus.targetCollider('shard-0')?.enabled).toBe(true);

    sec.handleBonusPhysicsEvent({
      type: 'hit',
      kind: 'sling',
      colliderId: 'vault-sling-left',
      x: 100,
      y: 600,
      speed: 350,
      ballId,
    });
    expect(session.bonusEarned).toBe(1650);
    expect(session.scoring.score).toBe(14000 + 1650);
    expect(session.scoring.bonusBank).toBe(8000);
  });

  it('tilt during the bonus stage ejects the player without losing a ball', () => {
    const session = enterBonus();
    const live = session.bonus.balls[0]!;
    live.state = 'held';
    live.heldTimer = 999;
    drainEvents(session);

    session.nudge('right');
    advance(session, 0.25);
    session.nudge('right');
    advance(session, 0.25);
    session.nudge('right');
    advance(session, 0.25);
    session.nudge('right');
    expect(session.tilted).toBe(true);
    expect(banners(drainEvents(session))).toContain('TILT');

    // Step until the exact frame the tilt penalty fires.
    let steps = 0;
    while (session.tilted && steps < 300) {
      session.step(DT);
      steps += 1;
    }
    expect(steps).toBeGreaterThan(180);
    expect(session.mode).toBe('main');
    expect(session.tilted).toBe(false);
    expect(session.ballsLeft).toBe(3);
    expect(session.bonus.balls).toHaveLength(0);
    // The hand-off step also advances the returned ball once.
    expect(session.ballSaveTimer).toBeGreaterThan(5.9);
    expect(session.ballSaveTimer).toBeLessThanOrEqual(6);
    expect(session.main.balls).toHaveLength(1);
    expect(session.main.balls[0]!.x).toBeGreaterThan(MAIN_CENTER_X);
    expect(session.main.balls[0]!.x).toBeLessThan(MAIN_CENTER_X + 1);
    expect(session.main.balls[0]!.y).toBeGreaterThan(1455);
    expect(session.main.balls[0]!.y).toBeLessThan(1461);
    const events = drainEvents(session);
    expect(events.some((e) => e.type === 'ball-lost')).toBe(false);
    expect(
      events.some(
        (e) =>
          e.type === 'banner' &&
          e.title === 'VAULT SEALED' &&
          e.subtitle?.startsWith('Tilted!') === true,
      ),
    ).toBe(true);
  });
});

describe('Hollow Sigils and the boss encounter', () => {
  it('completes the Hollow Sigils to summon the boss', () => {
    const session = newGame();
    hitBank(session, 'sigils');
    expect(session.boss.active).toBe(true);
    expect(session.boss.hp).toBe(5);
    expect(session.boss.maxHp).toBe(5);
    expect(session.boss.time).toBe(28);
    expect(session.boss.maxTime).toBe(28);
    expect(session.boss.invulnerable).toBeCloseTo(0.9, 6);
    expect(session.boss.defeatCount).toBe(0);
    expect(session.main.bossCollider?.enabled).toBe(true);
    for (const i of [0, 1, 2]) {
      expect(session.main.targetCollider(`sigil-${i}`)?.enabled).toBe(false);
    }
    expect(session.desiredMusicTrack).toBe('boss');
    expect(session.getHud().boss).toMatchObject({ active: true, hp: 5, maxHp: 5, time: 28 });
    // 1250 + 1250 + 2500 (x2) + 15000 (x2 convocation award).
    expect(session.scoring.score).toBe(20000);
    const events = drainEvents(session);
    expect(
      events.some(
        (e) => e.type === 'popup' && e.text === 'HOLLOW CONVOCATION' && e.points === 15000,
      ),
    ).toBe(true);
    expect(banners(events)).toContain(MAIN_TABLE.boss!.name);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'bossStart')).toBe(true);
  });

  it('only damages the boss after its spawn shield drops', () => {
    const session = newGame();
    hitBank(session, 'sigils');
    const boss = MAIN_TABLE.boss!;
    const sec = secrets(session);

    sec.handleBossHit(boss.x, boss.y);
    expect(session.boss.hp).toBe(5);
    advance(session, 0.5);
    sec.handleBossHit(boss.x, boss.y);
    expect(session.boss.hp).toBe(5);
    expect(session.boss.invulnerable).toBeGreaterThan(0);
    advance(session, 0.5);
    expect(session.boss.invulnerable).toBe(0);

    drainEvents(session);
    sec.handleBossHit(boss.x, boss.y);
    expect(session.boss.hp).toBe(4);
    expect(session.scoring.score).toBe(30000);
    const events = drainEvents(session);
    expect(
      events.some(
        (e) => e.type === 'popup' && e.text === boss.name && e.points === 10000 && e.color,
      ),
    ).toBe(true);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'bossHit')).toBe(true);
  });

  it('banishes the boss, grants one extra ball per game and advances the cycle', () => {
    const session = newGame();
    const sec = secrets(session);
    hitBank(session, 'sigils');
    advance(session, 0.95);
    drainEvents(session);

    for (let i = 0; i < 5; i += 1) sec.handleBossHit(225, 322);
    expect(session.boss.active).toBe(false);
    expect(session.boss.hp).toBe(0);
    expect(session.boss.defeatCount).toBe(1);
    expect(session.cycle).toBe(2);
    expect(session.extraBallAwarded).toBe(true);
    expect(session.ballsLeft).toBe(4);
    expect(session.boss.maxHp).toBe(5);
    expect(session.main.bossCollider?.enabled).toBe(false);
    expect(sec.bankResets.sigils).toBeCloseTo(1.4, 6);
    expect(session.desiredMusicTrack).toBe('main');

    const events = drainEvents(session);
    expect(events.some((e) => e.type === 'extra-ball' && e.ballsLeft === 4)).toBe(true);
    const banish = events.find(
      (e): e is Extract<GameEvent, { type: 'popup' }> =>
        e.type === 'popup' && e.text === 'HOLLOW STAR BANISHED',
    );
    expect(banish?.points).toBe(50000 * 4);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'extraBall')).toBe(true);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'bossDefeat')).toBe(true);
    expect(
      events.some((e) => e.type === 'banner' && e.subtitle === 'Cycle 2 — the forge grows crueler'),
    ).toBe(true);

    // Difficulty scales with the cycle: bumper kicks +8% per tier, rotors +12%.
    const bumper = session.main.colliders.find((c) => c.id === 'bumper-low-left');
    expect(bumper?.shape === 'circle' ? bumper.kick : 0).toBeCloseTo(305 * 1.08, 5);
    expect(session.main.rotors[0]?.angularSpeed).toBeCloseTo(0.95 * 1.12, 5);

    // Sigils recharge after 1.4 seconds at the new cycle.
    advance(session, 1.3);
    expect(session.bankProgress.sigils).toEqual([true, true, true]);
    advance(session, 0.2);
    expect(session.bankProgress.sigils).toEqual([false, false, false]);
    expect(session.main.targetCollider('sigil-0')?.enabled).toBe(true);

    // Cycle 2 boss: 7 HP and 26 seconds.
    hitBank(session, 'sigils');
    expect(session.boss.active).toBe(true);
    expect(session.boss.hp).toBe(7);
    expect(session.boss.maxHp).toBe(7);
    expect(session.boss.time).toBe(26);
    expect(session.boss.maxTime).toBe(26);
    advance(session, 0.95);
    drainEvents(session);
    for (let i = 0; i < 7; i += 1) sec.handleBossHit(225, 322);
    expect(session.boss.active).toBe(false);
    expect(session.cycle).toBe(3);
    expect(session.boss.defeatCount).toBe(2);
    expect(session.ballsLeft).toBe(4);
    expect(drainEvents(session).some((e) => e.type === 'extra-ball')).toBe(false);
  });

  it('lets the boss escape when its timer expires without defeat', () => {
    const session = newGame();
    hitBank(session, 'sigils');
    drainEvents(session);
    advance(session, 27.8);
    expect(session.boss.active).toBe(true);
    expect(session.boss.time).toBeGreaterThan(0);

    // Step until the exact frame the encounter times out.
    let steps = 0;
    while (session.boss.active && steps < 400) {
      session.step(DT);
      steps += 1;
    }
    expect(steps).toBeGreaterThan(0);
    expect(steps).toBeLessThanOrEqual(60);
    expect(session.boss.active).toBe(false);
    expect(session.boss.hp).toBe(0);
    expect(session.boss.time).toBe(0);
    expect(session.boss.defeatCount).toBe(0);
    expect(session.cycle).toBe(1);
    expect(session.ballsLeft).toBe(3);
    expect(session.main.bossCollider?.enabled).toBe(false);
    expect(secrets(session).bankResets.sigils).toBeCloseTo(1.5, 6);
    const events = drainEvents(session);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'bossEscape')).toBe(true);
    expect(banners(events)).toContain('THE HOLLOW STAR FADES');
    expect(events.some((e) => e.type === 'extra-ball')).toBe(false);
    expect(session.desiredMusicTrack).toBe('main');

    advance(session, 1.6);
    expect(session.bankProgress.sigils).toEqual([false, false, false]);
    expect(session.main.targetCollider('sigil-0')?.enabled).toBe(true);
  });

  it('ends the boss encounter immediately when the ball drains', () => {
    const session = newGame();
    hitBank(session, 'sigils');
    drainOnlyBall(session);
    expect(session.boss.active).toBe(false);
    expect(session.boss.defeatCount).toBe(0);
    expect(session.cycle).toBe(1);
    expect(session.main.bossCollider?.enabled).toBe(false);
    expect(session.bankProgress.sigils).toEqual([false, false, false]);
    expect(session.main.targetCollider('sigil-0')?.enabled).toBe(true);
    expect(session.ballsLeft).toBe(2);
    expect(session.awaitingLaunch).toBe(true);
  });
});

describe('nudging and tilt', () => {
  it('applies directional impulses and respects the nudge cooldown', () => {
    const session = newGame();
    const ball = session.main.balls[0]!;

    expect(session.nudge('right')).toBe(true);
    expect(ball.vx).toBe(98);
    expect(ball.vy).toBe(-14);
    expect(session.getHud().tiltFraction).toBeCloseTo(0.85 / 3, 6);
    // Cooldown blocks a second nudge in the same instant.
    expect(session.nudge('right')).toBe(false);
    expect(ball.vx).toBe(98);

    advance(session, 0.25);
    const vxBefore = ball.vx;
    expect(session.nudge('left')).toBe(true);
    expect(ball.vx).toBeCloseTo(vxBefore - 98, 6);
    expect(ball.vy).toBeLessThan(-14);

    advance(session, 0.25);
    const forward = newGame();
    expect(forward.nudge('forward')).toBe(true);
    const forwardBall = forward.main.balls[0]!;
    expect(forwardBall.vy).toBe(-95);
    expect(Math.abs(forwardBall.vx)).toBe(14);
  });

  it('decays the tilt meter over time when the player behaves', () => {
    const session = newGame();
    session.nudge('right');
    advance(session, 1.0);
    expect(session.tiltMeter).toBeCloseTo(0.85 - 0.42, 4);
    advance(session, 2.0);
    expect(session.tiltMeter).toBe(0);
  });

  it('warns once, then tilts and loses the ball after repeated nudging', () => {
    const session = newGame();
    freezeMainBall(session);
    drainEvents(session);

    session.nudge('right');
    advance(session, 0.25);
    session.nudge('left');
    expect(session.tiltMeter).toBeLessThan(2);
    advance(session, 0.25);
    session.nudge('right');
    expect(session.tilted).toBe(false);
    expect(session.tiltMeter).toBeGreaterThanOrEqual(2);
    let events = drainEvents(session);
    expect(banners(events)).toContain('TILT WARNING');
    expect(events.some((e) => e.type === 'sfx' && e.name === 'tiltWarning')).toBe(true);

    // The warning is not repeated while the meter stays above the line.
    advance(session, 0.25);
    session.nudge('forward');
    events = drainEvents(session);
    expect(banners(events)).not.toContain('TILT WARNING');
    expect(session.tilted).toBe(true);
    expect(session.tiltMeter).toBe(3);
    expect(banners(events)).toContain('TILT');
    expect(events.some((e) => e.type === 'sfx' && e.name === 'tilt')).toBe(true);

    // While tilted, the table rejects launch, flippers and nudges.
    const ball = session.main.balls[0]!;
    ball.state = 'free';
    expect(session.awaitingLaunch).toBe(true);
    expect(session.launch(0.65)).toBe(false);
    expect(ball.vy).toBeGreaterThan(-50);
    expect(session.nudge('left')).toBe(false);
    session.setFlipper('left', true);
    expect(session.main.flippers.find((f) => f.side === 'left')?.pressed).toBe(false);

    // The tilt penalty arrives after the short grace period.
    advance(session, 0.8);
    expect(session.tilted).toBe(true);
    expect(session.ballsLeft).toBe(3);
    advance(session, 0.15);
    expect(session.tilted).toBe(false);
    expect(session.tiltMeter).toBe(0);
    expect(session.ballsLeft).toBe(2);
    expect(session.main.balls).toHaveLength(1);
    expect(session.awaitingLaunch).toBe(true);
    events = drainEvents(session);
    expect(events.some((e) => e.type === 'ball-lost' && e.ballsLeft === 2)).toBe(true);
    expect(banners(events)).toContain('NEW BALL');
  });

  it('a tilt on the final ball ends the game', () => {
    const session = newGame();
    session.ballsLeft = 1;
    freezeMainBall(session);
    for (let i = 0; i < 4; i += 1) {
      session.nudge('right');
      advance(session, 0.25);
    }
    expect(session.tilted).toBe(true);
    advance(session, 0.95);
    expect(session.status).toBe('gameover');
    expect(session.ballsLeft).toBe(0);
    expect(session.tilted).toBe(false);
  });
});

describe('saved runs and continue', () => {
  it('exports a snapshot of the durable run state', () => {
    const session = newGame();
    hitTarget(session, 'cinder-0');
    hitTarget(session, 'cinder-1');
    expect(session.exportSavedRun()).toEqual({
      version: 1,
      score: 1000,
      ballsLeft: 3,
      cycle: 1,
      cinder: [true, true, false],
      seals: [false, false, false],
      sigils: [false, false, false],
      cinderCharges: 0,
      cacheFound: false,
      bossDefeats: 0,
      extraBallAwarded: false,
      bestCombo: 2,
      bonusBank: 1000,
    });
    // The snapshot is a copy: later play does not mutate an exported run.
    const exported = session.exportSavedRun();
    hitTarget(session, 'cinder-2');
    expect(exported.cinder).toEqual([true, true, false]);
    expect(exported.score).toBe(1000);
  });

  it('continues a saved run with score, banks, progress and targets restored', () => {
    const run = validRun({
      score: 77770,
      ballsLeft: 2,
      cycle: 3,
      cinder: [true, true, false],
      seals: [true, false, true],
      sigils: [false, true, true],
      cinderCharges: 2,
      cacheFound: true,
      bossDefeats: 2,
      extraBallAwarded: true,
      bestCombo: 9,
      bonusBank: 4500,
    });
    const session = new GameSession();
    session.continueGame(run);

    expect(session.status).toBe('playing');
    expect(session.mode).toBe('main');
    expect(session.scoring.score).toBe(77770);
    expect(session.scoring.bonusBank).toBe(4500);
    expect(session.scoring.bestCombo).toBe(9);
    expect(session.scoring.comboHits).toBe(0);
    expect(session.ballsLeft).toBe(2);
    expect(session.cycle).toBe(3);
    expect(session.cinderCharges).toBe(2);
    expect(session.cacheFound).toBe(true);
    expect(session.extraBallAwarded).toBe(true);
    expect(session.boss.defeatCount).toBe(2);
    expect(session.bankProgress.cinder).toEqual([true, true, false]);
    expect(session.bankProgress.seals).toEqual([true, false, true]);
    expect(session.bankProgress.sigils).toEqual([false, true, true]);
    expect(session.awaitingLaunch).toBe(true);
    expect(session.main.balls).toHaveLength(1);
    expect(session.ballSaveTimer).toBe(0);

    // Targets mirror stored bank progress.
    expect(session.main.targetCollider('cinder-0')?.enabled).toBe(false);
    expect(session.main.targetCollider('cinder-1')?.enabled).toBe(false);
    expect(session.main.targetCollider('cinder-2')?.enabled).toBe(true);
    expect(session.main.targetCollider('seal-0')?.enabled).toBe(false);
    expect(session.main.targetCollider('seal-1')?.enabled).toBe(true);
    expect(session.main.targetCollider('seal-2')?.enabled).toBe(false);
    expect(session.main.targetCollider('sigil-0')?.enabled).toBe(true);
    expect(session.main.targetCollider('sigil-1')?.enabled).toBe(false);
    expect(session.main.targetCollider('sigil-2')?.enabled).toBe(false);

    // Difficulty is re-applied for the saved cycle.
    const bumper = session.main.colliders.find((c) => c.id === 'bumper-low-left');
    expect(bumper?.shape === 'circle' ? bumper.kick : 0).toBeCloseTo(305 * (1 + 2 * 0.08), 5);
    expect(session.desiredMusicTrack).toBe('main');

    const events = drainEvents(session);
    const resume = events.find((e) => e.type === 'banner' && e.title === 'RITE RESUMED');
    expect(resume).toBeDefined();
    expect(events.some((e) => e.type === 'banner' && e.subtitle === '2 balls · Cycle 3')).toBe(
      true,
    );
  });

  it('normalises fully-lit banks when continuing so a run can never be stuck', () => {
    const session = new GameSession();
    session.continueGame(
      validRun({
        cinder: [true, true, true],
        seals: [true, true, true],
        sigils: [true, true, true],
      }),
    );
    expect(session.bankProgress.cinder).toEqual([false, false, false]);
    expect(session.bankProgress.seals).toEqual([false, false, false]);
    expect(session.bankProgress.sigils).toEqual([false, false, false]);
    for (const id of ['cinder-0', 'seal-0', 'sigil-0']) {
      expect(session.main.targetCollider(id)?.enabled).toBe(true);
    }
  });

  it('round-trips a live game through exportSavedRun and continueGame', () => {
    const first = newGame();
    hitBank(first, 'cinder'); // charge 1, bank resets after 2.2 s
    hitTarget(first, 'seal-0');
    hitTarget(first, 'sigil-0');
    first.launch(0.65);
    first.ballsLeft = 2;
    const saved = first.exportSavedRun();
    expect(sanitizeSavedRun(saved)).toEqual(saved);

    const second = new GameSession();
    second.continueGame(sanitizeSavedRun(saved)!);
    expect(second.scoring.score).toBe(first.scoring.score);
    expect(second.scoring.bonusBank).toBe(first.scoring.bonusBank);
    expect(second.cinderCharges).toBe(1);
    expect(second.bankProgress.cinder).toEqual([false, false, false]);
    expect(second.bankProgress.seals).toEqual([true, false, false]);
    expect(second.bankProgress.sigils).toEqual([true, false, false]);
    expect(second.ballsLeft).toBe(2);
    expect(second.awaitingLaunch).toBe(true);
    expect(second.main.balls).toHaveLength(1);
    expect(second.exportSavedRun()).toEqual({
      ...saved,
      cinder: [false, false, false],
    });
  });

  it('resuming replaces any state left over from an earlier game', () => {
    const session = newGame();
    hitBank(session, 'sigils');
    hitTarget(session, 'seal-0');
    session.continueGame(validRun());
    expect(session.boss.active).toBe(false);
    expect(session.bankProgress.sigils).toEqual([false, false, true]);
    expect(session.bankProgress.seals).toEqual([false, true, false]);
    expect(session.main.balls).toHaveLength(1);
    expect(session.scoring.bonusBank).toBe(800);
  });
});

describe('sanitizeSavedRun', () => {
  it('accepts and normalises a valid run', () => {
    const run = validRun();
    expect(sanitizeSavedRun(run)).toEqual(run);
    expect(sanitizeSavedRun({ ...run, score: 99.9, ballsLeft: 2.9, cycle: 1.9 })).toEqual({
      ...run,
      score: 99,
      ballsLeft: 2,
      cycle: 1,
    });
    // Unknown fields are stripped.
    const cleaned = sanitizeSavedRun({ ...run, injected: 'payload' });
    expect(cleaned).toEqual(run);
    expect(Object.keys(cleaned!).sort()).toEqual(Object.keys(run).sort());
  });

  it('rejects structurally invalid payloads', () => {
    expect(sanitizeSavedRun(null)).toBeNull();
    expect(sanitizeSavedRun(undefined)).toBeNull();
    expect(sanitizeSavedRun('run')).toBeNull();
    expect(sanitizeSavedRun(42)).toBeNull();
    expect(sanitizeSavedRun([])).toBeNull();
    expect(sanitizeSavedRun({})).toBeNull();
    expect(sanitizeSavedRun(validRun({ version: 2 as unknown as 1 }))).toBeNull();
  });

  it('rejects unusable score, ball count and cycle values', () => {
    for (const score of [-1, Number.NaN, Number.POSITIVE_INFINITY, '100', null]) {
      expect(sanitizeSavedRun(validRun({ score: score as unknown as number }))).toBeNull();
    }
    for (const ballsLeft of [0, 10, -3, Number.NaN]) {
      expect(sanitizeSavedRun(validRun({ ballsLeft: ballsLeft as unknown as number }))).toBeNull();
    }
    for (const cycle of [0, 1000, -1, Number.NaN]) {
      expect(sanitizeSavedRun(validRun({ cycle: cycle as unknown as number }))).toBeNull();
    }
  });

  it('rejects malformed bank progress arrays', () => {
    expect(sanitizeSavedRun(validRun({ cinder: null as unknown as boolean[] }))).toBeNull();
    expect(sanitizeSavedRun(validRun({ cinder: [true, false] }))).toBeNull();
    expect(sanitizeSavedRun(validRun({ cinder: [true, false, false, true] }))).toBeNull();
    expect(
      sanitizeSavedRun(validRun({ cinder: [true, 1, false] as unknown as boolean[] })),
    ).toBeNull();
    expect(
      sanitizeSavedRun(validRun({ seals: ['true', 'false', 'true'] as unknown as boolean[] })),
    ).toBeNull();
    expect(sanitizeSavedRun(validRun({ sigils: [] as boolean[] }))).toBeNull();
  });

  it('clamps optional numeric fields and coerces optional flags safely', () => {
    const dirty = {
      ...validRun(),
      cinderCharges: 99,
      bossDefeats: 123456,
      bestCombo: -10,
      bonusBank: -500,
      cacheFound: 'yes',
      extraBallAwarded: 1,
    };
    const cleaned = sanitizeSavedRun(dirty);
    expect(cleaned).not.toBeNull();
    expect(cleaned).toMatchObject({
      cinderCharges: 2,
      bossDefeats: 9999,
      bestCombo: 0,
      bonusBank: 0,
      cacheFound: false,
      extraBallAwarded: false,
    });

    const missing = sanitizeSavedRun({
      version: 1,
      score: 10,
      ballsLeft: 1,
      cycle: 2,
      cinder: [false, false, false],
      seals: [false, false, false],
      sigils: [false, false, false],
    });
    expect(missing).toEqual({
      version: 1,
      score: 10,
      ballsLeft: 1,
      cycle: 2,
      cinder: [false, false, false],
      seals: [false, false, false],
      sigils: [false, false, false],
      cinderCharges: 0,
      cacheFound: false,
      bossDefeats: 0,
      extraBallAwarded: false,
      bestCombo: 0,
      bonusBank: 0,
    });
  });

  it('drops non-finite optional numbers back to safe defaults', () => {
    const cleaned = sanitizeSavedRun({
      ...validRun(),
      cinderCharges: Number.NaN,
      bossDefeats: Number.POSITIVE_INFINITY,
      bestCombo: 'lots',
      bonusBank: null,
    });
    expect(cleaned).toMatchObject({
      cinderCharges: 0,
      bossDefeats: 0,
      bestCombo: 0,
      bonusBank: 0,
    });
  });
});

describe('simulation stability', () => {
  it('is deterministic for identical inputs', () => {
    const play = (): { x: number; y: number; vx: number; vy: number; score: number } => {
      const session = newGame();
      session.launch(0.65);
      advance(session, 6, (step) => {
        session.setFlipper('left', step % 240 < 30);
        session.setFlipper('right', step % 240 >= 120 && step % 240 < 150);
      });
      const ball = session.main.balls[0]!;
      return {
        x: ball.x,
        y: ball.y,
        vx: ball.vx,
        vy: ball.vy,
        score: session.scoring.score,
      };
    };
    const a = play();
    const b = play();
    expect(a).toEqual(b);
    expect(a.score).toBeGreaterThan(0);
  });

  it('survives two minutes of greedy no-skill play without NaN, stuck balls or crashes', () => {
    const session = newGame();
    let relaunchIn = 0;
    let sawMultiball = false;
    let sawBonus = false;
    let sawBoss = false;
    let steps = 0;
    let sawTargetHit = false;
    let relaunchWait = 0;

    advance(session, 120, (step) => {
      steps = step;
      // Alternate flippers on a steady rhythm so the ball keeps hitting things.
      const phase = step % 200;
      session.setFlipper('left', phase < 22 && Math.floor(step / 200) % 2 === 0);
      session.setFlipper('right', phase < 22 && Math.floor(step / 200) % 2 === 1);

      if (session.isMultiball) sawMultiball = true;
      if (session.mode === 'bonus') sawBonus = true;
      if (session.boss.active) sawBoss = true;
      if (
        session.bankProgress.cinder.some(Boolean) ||
        session.bankProgress.seals.some(Boolean) ||
        session.bankProgress.sigils.some(Boolean)
      ) {
        sawTargetHit = true;
      }

      if (session.status === 'playing' && session.awaitingLaunch) {
        relaunchWait += 1;
        if (relaunchWait > 40) {
          session.launch(0.5 + (step % 50) / 100);
          relaunchWait = 0;
        }
      } else {
        relaunchWait = 0;
      }

      // Invariants checked every quarter second.
      if (step % 60 === 0) {
        for (const table of [session.main, session.bonus]) {
          for (const ball of table.balls) {
            expect(Number.isFinite(ball.x)).toBe(true);
            expect(Number.isFinite(ball.y)).toBe(true);
            expect(Number.isFinite(ball.vx)).toBe(true);
            expect(Number.isFinite(ball.vy)).toBe(true);
            expect(ball.x).toBeGreaterThan(-40);
            expect(ball.x).toBeLessThan(520);
            if (ball.state === 'free') {
              expect(ball.y).toBeGreaterThan(-140);
              expect(ball.y).toBeLessThan(table.world.drainY + 40);
            }
          }
        }
        expect(Number.isFinite(session.scoring.score)).toBe(true);
        expect(session.scoring.score).toBeGreaterThanOrEqual(0);
        expect(Number.isFinite(session.scoring.multiplier)).toBe(true);
        expect(session.scoring.multiplier).toBeLessThanOrEqual(10);
        expect(session.scoring.multiplier).toBeGreaterThanOrEqual(1);
        expect(session.ballsLeft).toBeGreaterThanOrEqual(0);
        if (session.mode === 'bonus') expect(session.bonusTimer).toBeGreaterThanOrEqual(0);
        else expect(session.bonus.balls).toHaveLength(0);
      }
      relaunchIn = relaunchWait;
    });

    expect(steps).toBe(120 * 240 - 1);
    expect(relaunchIn).toBeGreaterThanOrEqual(0);
    expect(session.status === 'playing' || session.status === 'gameover').toBe(true);
    expect(session.scoring.score).toBeGreaterThan(0);
    // Real play reaches the playfield targets (cinder, seals or sigils).
    expect(sawTargetHit).toBe(true);
    expect(sawBonus || sawMultiball || sawBoss || session.status === 'gameover').toBe(true);
  });
});

describe('roaming imps', () => {
  /** Launches a ball and parks it in a held state so only timers move. */
  function launchAndPark(session: GameSession): void {
    expect(session.launch(0.65)).toBe(true);
    freezeMainBall(session);
  }

  it('does not wake an imp while the ball waits on the plunger', () => {
    const session = newGame();
    advance(session, 5);
    expect(session.getCreatureSnapshots().filter((c) => c.active)).toHaveLength(0);
    expect(session.getHud().creatureCount).toBe(0);
    expect(session.getHud().nextCreatureIn).toBe(3);
    expect(drainEvents(session).some((e) => e.type === 'sfx' && e.name === 'creatureSpawn')).toBe(
      false,
    );
  });

  it('wakes the first imp after three seconds of launched play', () => {
    const session = newGame();
    launchAndPark(session);
    advance(session, 2.9);
    expect(session.getCreatureSnapshots().filter((c) => c.active)).toHaveLength(0);
    expect(drainEvents(session).some((e) => e.type === 'banner' && e.title === 'IMPS STIR')).toBe(
      false,
    );

    advance(session, 0.2);
    const active = session.getCreatureSnapshots().filter((c) => c.active);
    expect(active).toHaveLength(1);
    const imp = active[0]!;
    const def = MAIN_TABLE.creatures.find((c) => c.id === imp.id);
    if (!def) throw new Error('missing imp definition');
    expect(imp.kind).toBe('pyre-imp');
    expect(imp.name).toBe('PYRE IMP');
    expect(imp.points).toBe(1500);
    expect(imp.age).toBeGreaterThan(0);
    expect(imp.timeLeft).toBeCloseTo(imp.lifetime - imp.age, 9);
    const expected = creaturePosition(def, imp.age);
    expect(imp.x).toBeCloseTo(expected.x, 9);
    expect(imp.y).toBeCloseTo(expected.y, 9);

    const hud = session.getHud();
    expect(hud.creatureCount).toBe(1);
    expect(hud.nextCreatureIn).toBeGreaterThan(5.5);
    expect(hud.nextCreatureIn).toBeLessThan(6);

    const events = drainEvents(session);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'creatureSpawn')).toBe(true);
    expect(
      events.some(
        (e) =>
          e.type === 'popup' &&
          e.text === 'PYRE IMP WAKES' &&
          e.color === creatureColor('pyre-imp'),
      ),
    ).toBe(true);
    expect(banners(events)).toEqual(['IMPS STIR']);
  });

  it('banishes an imp on ball contact for combo-scored points, then wakes the next species', () => {
    const session = newGame();
    launchAndPark(session);
    advance(session, 3.1);
    drainEvents(session);

    const first = session.getCreatureSnapshots().find((c) => c.active);
    if (!first) throw new Error('expected an active imp');
    const ball = session.main.balls[0]!;
    ball.state = 'free';
    ball.x = first.x;
    ball.y = first.y;
    ball.prevX = first.x;
    ball.prevY = first.y;
    ball.vx = 0;
    ball.vy = 0;
    ball.stuckTime = 0;
    session.step(DT);

    expect(session.scoring.score).toBe(1500);
    expect(session.scoring.comboHits).toBe(1);
    expect(session.getCreatureSnapshots().find((c) => c.id === first.id)?.active).toBe(false);
    expect(session.getHud().creatureCount).toBe(0);
    expect(session.getHud().nextCreatureIn).toBeGreaterThan(5);
    const events = drainEvents(session);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'creatureBanish')).toBe(true);
    expect(
      events.some((e) => e.type === 'popup' && e.text === 'PYRE IMP' && e.points === 1500),
    ).toBe(true);
    expect(
      events.some(
        (e) => e.type === 'popup' && e.text === 'PYRE IMP' && e.color === creatureColor('pyre-imp'),
      ),
    ).toBe(true);

    // Park the ball where the imp was, far from the next spawn point.
    freezeMainBall(session);
    advance(session, 5.4);
    expect(session.getCreatureSnapshots().filter((c) => c.active)).toHaveLength(0);
    advance(session, 0.8);
    const active = session.getCreatureSnapshots().filter((c) => c.active);
    expect(active).toHaveLength(1);
    expect(active[0]!.kind).toBe('veil-imp');
    expect(active[0]!.name).toBe('VEIL IMP');
    expect(active[0]!.points).toBe(2500);
    expect(session.getHud().creatureCount).toBe(1);
    const later = drainEvents(session);
    expect(later.some((e) => e.type === 'popup' && e.text === 'VEIL IMP WAKES')).toBe(true);
    expect(later.some((e) => e.type === 'banner' && e.title === 'IMPS STIR')).toBe(false);
    expect(later.some((e) => e.type === 'sfx' && e.name === 'creatureSpawn')).toBe(true);
  });

  it('lets imps escape after their lifetime and keeps the encounter banner to one showing', () => {
    const session = newGame();
    launchAndPark(session);
    advance(session, 3.1);
    expect(session.getCreatureSnapshots().filter((c) => c.active)).toHaveLength(1);
    advance(session, 6.1);
    expect(session.getCreatureSnapshots().filter((c) => c.active)).toHaveLength(2);
    drainEvents(session);

    // The Pyre Imp reaches its 12 s lifetime as the next spawn timer elapses.
    advance(session, 6.0);
    const events = drainEvents(session);
    expect(events.some((e) => e.type === 'sfx' && e.name === 'creatureFlee')).toBe(true);
    expect(events.filter((e) => e.type === 'sfx' && e.name === 'creatureSpawn')).toHaveLength(1);
    const active = session.getCreatureSnapshots().filter((c) => c.active);
    expect(active).toHaveLength(2);
    expect(active.map((c) => c.kind).sort()).toEqual(['pyre-imp', 'veil-imp']);
    expect(session.scoring.score).toBe(0);
    const allEvents = [...events];
    // A fresh session is needed to observe the one-time banner; this run already showed it.
    expect(allEvents.some((e) => e.type === 'banner' && e.title === 'IMPS STIR')).toBe(false);
  });

  it('despawns imps between balls, enters the Null Vault empty and stays out of saved runs', () => {
    const session = newGame();
    launchAndPark(session);
    advance(session, 3.1);
    expect(session.getCreatureSnapshots().filter((c) => c.active)).toHaveLength(1);

    // Let the ball-save window lapse, then drain the only ball: a new ball starts clean.
    advance(session, 5.5);
    drainOnlyBall(session);
    expect(session.ballsLeft).toBe(2);
    expect(session.awaitingLaunch).toBe(true);
    expect(session.getCreatureSnapshots().filter((c) => c.active)).toHaveLength(0);
    expect(session.getHud().creatureCount).toBe(0);
    expect(session.getHud().nextCreatureIn).toBe(3);

    const run = session.exportSavedRun();
    expect('creatures' in run).toBe(false);
    const resumed = new GameSession();
    resumed.continueGame(run);
    expect(resumed.getCreatureSnapshots().filter((c) => c.active)).toHaveLength(0);
    expect(resumed.getHud().nextCreatureIn).toBe(3);

    // Starting the bonus stage clears any imp that was loose on the main table.
    const bonusBound = newGame();
    launchAndPark(bonusBound);
    advance(bonusBound, 3.1);
    expect(bonusBound.getCreatureSnapshots().filter((c) => c.active)).toHaveLength(1);
    hitBank(bonusBound, 'seals');
    expect(bonusBound.mode).toBe('bonus');
    expect(bonusBound.getCreatureSnapshots().filter((c) => c.active)).toHaveLength(0);
    expect(bonusBound.getHud().creatureCount).toBe(0);
  });
});
