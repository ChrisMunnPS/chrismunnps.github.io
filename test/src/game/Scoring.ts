import { clamp } from '../core/math';

export const MAX_MULTIPLIER = 10;
export const COMBO_WINDOW_SECONDS = 2.6;
const HITS_PER_MULTIPLIER = 3;

export interface ScoreOptions {
  /** Whether this hit extends the combo chain and receives its multiplier. */
  combo?: boolean;
  /** Whether the hit also feeds the end-of-ball bonus bank. */
  bank?: boolean;
}

export interface ScoreResult {
  gained: number;
  multiplier: number;
  comboHits: number;
}

/**
 * Score, combo and end-of-ball bonus bookkeeping. Pure logic (no DOM/timers),
 * making every scoring rule straightforward to unit test.
 */
export class Scoring {
  score = 0;
  comboHits = 0;
  comboTimer = 0;
  bonusBank = 0;
  bestCombo = 0;

  get multiplier(): number {
    return Math.min(MAX_MULTIPLIER, 1 + Math.floor(this.comboHits / HITS_PER_MULTIPLIER));
  }

  get comboTimerFraction(): number {
    return clamp(this.comboTimer / COMBO_WINDOW_SECONDS, 0, 1);
  }

  /** Progress within the current multiplier tier (0..2 hits). */
  get tierProgress(): number {
    return this.comboHits % HITS_PER_MULTIPLIER;
  }

  get nextMultiplierIn(): number {
    if (this.multiplier >= MAX_MULTIPLIER) return 0;
    return HITS_PER_MULTIPLIER - this.tierProgress;
  }

  reset(): void {
    this.score = 0;
    this.comboHits = 0;
    this.comboTimer = 0;
    this.bonusBank = 0;
    this.bestCombo = 0;
  }

  resetCombo(): void {
    this.comboHits = 0;
    this.comboTimer = 0;
  }

  /** Advances the combo timer. Returns true when an active combo expires. */
  step(dt: number): boolean {
    if (this.comboTimer <= 0) return false;
    this.comboTimer -= dt;
    if (this.comboTimer <= 0) {
      const hadCombo = this.comboHits > 0;
      this.comboTimer = 0;
      this.comboHits = 0;
      return hadCombo;
    }
    return false;
  }

  /**
   * Registers a scoring hit. Combo hits are counted before applying the
   * multiplier so the third hit in a chain immediately receives x2.
   */
  register(basePoints: number, options: ScoreOptions = {}): ScoreResult {
    const base = Math.max(0, Math.round(basePoints));
    const useCombo = options.combo ?? true;
    if (useCombo) {
      this.comboHits += 1;
      this.comboTimer = COMBO_WINDOW_SECONDS;
      if (this.comboHits > this.bestCombo) this.bestCombo = this.comboHits;
    }
    const multiplier = this.multiplier;
    const gained = Math.round((base * multiplier) / 10) * 10;
    this.score += gained;
    if (options.bank ?? true) {
      this.bonusBank += Math.round(base / 10) * 10;
    }
    return { gained, multiplier, comboHits: this.comboHits };
  }

  /** Adds points without combo or bonus-bank side effects (e.g. end-of-ball bonus). */
  addDirect(points: number): number {
    const amount = Math.max(0, Math.round(points));
    this.score += amount;
    return amount;
  }

  /** Converts the accumulated bonus bank into points using the current multiplier. */
  cashOutEndOfBallBonus(): { points: number; bank: number; multiplier: number } {
    const bank = this.bonusBank;
    const multiplier = this.multiplier;
    const points = Math.round((bank * multiplier) / 10) * 10;
    this.bonusBank = 0;
    this.score += points;
    return { points, bank, multiplier };
  }
}
