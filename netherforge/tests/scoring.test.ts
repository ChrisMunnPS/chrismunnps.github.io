import { describe, expect, it } from 'vitest';
import { COMBO_WINDOW_SECONDS, MAX_MULTIPLIER, Scoring } from '../src/game/Scoring';

describe('Scoring combo and multipliers', () => {
  it('counts the combo hit before applying the multiplier', () => {
    const scoring = new Scoring();
    expect(scoring.multiplier).toBe(1);

    const first = scoring.register(100);
    const second = scoring.register(100);
    const third = scoring.register(100);

    expect(first).toEqual({ gained: 100, multiplier: 1, comboHits: 1 });
    expect(second).toEqual({ gained: 100, multiplier: 1, comboHits: 2 });
    // Third hit in the chain reaches the next tier and immediately scores x2.
    expect(third).toEqual({ gained: 200, multiplier: 2, comboHits: 3 });
    expect(scoring.score).toBe(400);
  });

  it('raises the multiplier every three hits and caps at the maximum', () => {
    const scoring = new Scoring();
    for (let hit = 1; hit < 27; hit += 1) scoring.register(10);
    expect(scoring.multiplier).toBe(9);
    expect(scoring.nextMultiplierIn).toBe(1);

    scoring.register(10);
    expect(scoring.comboHits).toBe(27);
    expect(scoring.multiplier).toBe(MAX_MULTIPLIER);
    expect(scoring.nextMultiplierIn).toBe(0);

    for (let hit = 0; hit < 30; hit += 1) scoring.register(10);
    expect(scoring.multiplier).toBe(MAX_MULTIPLIER);
    expect(scoring.bestCombo).toBe(57);
  });

  it('reports progress toward the next multiplier tier', () => {
    const scoring = new Scoring();
    expect(scoring.tierProgress).toBe(0);
    expect(scoring.nextMultiplierIn).toBe(3);
    scoring.register(10);
    expect(scoring.tierProgress).toBe(1);
    expect(scoring.nextMultiplierIn).toBe(2);
    scoring.register(10);
    expect(scoring.tierProgress).toBe(2);
    expect(scoring.nextMultiplierIn).toBe(1);
    scoring.register(10);
    expect(scoring.tierProgress).toBe(0);
    expect(scoring.nextMultiplierIn).toBe(3);
  });

  it('resets the combo timer on every scoring hit', () => {
    const scoring = new Scoring();
    scoring.register(100);
    expect(scoring.comboTimer).toBe(COMBO_WINDOW_SECONDS);
    expect(scoring.step(2)).toBe(false);
    expect(scoring.comboTimer).toBeCloseTo(0.6);
    scoring.register(100);
    expect(scoring.comboTimer).toBe(COMBO_WINDOW_SECONDS);
    expect(scoring.comboHits).toBe(2);
  });

  it('expires the combo once after the window elapses', () => {
    const scoring = new Scoring();
    scoring.register(100);
    scoring.register(100);
    scoring.register(100);
    expect(scoring.step(1)).toBe(false);
    expect(scoring.comboHits).toBe(3);
    expect(scoring.step(1.7)).toBe(true);
    expect(scoring.comboHits).toBe(0);
    expect(scoring.comboTimer).toBe(0);
    expect(scoring.multiplier).toBe(1);
    // Expiry only reports once; further steps with an empty chain are quiet.
    expect(scoring.step(1)).toBe(false);
    expect(scoring.step(5)).toBe(false);
  });

  it('keeps the score and bonus bank when only the combo resets', () => {
    const scoring = new Scoring();
    scoring.register(100);
    scoring.register(100);
    scoring.register(100);
    scoring.resetCombo();
    expect(scoring.comboHits).toBe(0);
    expect(scoring.comboTimer).toBe(0);
    expect(scoring.score).toBe(400);
    expect(scoring.bonusBank).toBe(300);
    expect(scoring.bestCombo).toBe(3);
    expect(scoring.multiplier).toBe(1);
  });

  it('supports hits that skip the combo or the bonus bank', () => {
    const scoring = new Scoring();
    scoring.register(100);
    scoring.register(100);
    scoring.register(100);
    // x2 is active now.
    const noCombo = scoring.register(200, { combo: false });
    expect(noCombo).toEqual({ gained: 400, multiplier: 2, comboHits: 3 });
    const noBank = scoring.register(100, { bank: false });
    expect(noBank).toEqual({ gained: 200, multiplier: 2, comboHits: 4 });
    expect(scoring.bonusBank).toBe(300 + 200 + 0);
  });

  it('rounds payouts to the nearest ten points', () => {
    const scoring = new Scoring();
    expect(scoring.register(125).gained).toBe(130);
    expect(scoring.bonusBank).toBe(130);
    expect(scoring.register(-50).gained).toBe(0);
  });

  it('tracks the best combo ever reached in the game', () => {
    const scoring = new Scoring();
    for (let i = 0; i < 5; i += 1) scoring.register(10);
    scoring.resetCombo();
    for (let i = 0; i < 3; i += 1) scoring.register(10);
    expect(scoring.bestCombo).toBe(5);
  });
});

describe('Scoring end-of-ball bonus and direct points', () => {
  it('cashes out the bonus bank using the current multiplier exactly once', () => {
    const scoring = new Scoring();
    scoring.register(100);
    scoring.register(100);
    scoring.register(100);
    expect(scoring.score).toBe(400);
    expect(scoring.bonusBank).toBe(300);

    const payout = scoring.cashOutEndOfBallBonus();
    expect(payout).toEqual({ points: 600, bank: 300, multiplier: 2 });
    expect(scoring.score).toBe(1000);
    expect(scoring.bonusBank).toBe(0);

    expect(scoring.cashOutEndOfBallBonus()).toEqual({ points: 0, bank: 0, multiplier: 2 });
    expect(scoring.score).toBe(1000);
  });

  it('does not modify the combo when cashing out the bonus', () => {
    const scoring = new Scoring();
    scoring.register(100);
    const comboBefore = scoring.comboHits;
    scoring.cashOutEndOfBallBonus();
    expect(scoring.comboHits).toBe(comboBefore);
    expect(scoring.bonusBank).toBe(0);
  });

  it('adds direct points without touching the combo or bank', () => {
    const scoring = new Scoring();
    scoring.register(100);
    expect(scoring.addDirect(2500)).toBe(2500);
    expect(scoring.score).toBe(2600);
    expect(scoring.comboHits).toBe(1);
    expect(scoring.bonusBank).toBe(100);
    expect(scoring.addDirect(-100)).toBe(0);
  });

  it('clears all bookkeeping on reset', () => {
    const scoring = new Scoring();
    for (let i = 0; i < 6; i += 1) scoring.register(100);
    scoring.addDirect(500);
    scoring.reset();
    expect(scoring.score).toBe(0);
    expect(scoring.comboHits).toBe(0);
    expect(scoring.comboTimer).toBe(0);
    expect(scoring.bonusBank).toBe(0);
    expect(scoring.bestCombo).toBe(0);
    expect(scoring.multiplier).toBe(1);
    expect(scoring.comboTimerFraction).toBe(0);
  });
});
