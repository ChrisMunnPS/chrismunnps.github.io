/**
 * Fixed-timestep accumulator. Physics runs at a constant rate regardless of
 * display refresh rate; leftover time is interpolated visually by the caller.
 */
export class FixedStepClock {
  private accumulator = 0;
  private last = 0;
  private running = false;

  constructor(
    readonly stepSeconds: number,
    /** Never simulate more than this many steps in one frame (spiral-of-death guard). */
    readonly maxStepsPerFrame = 12,
  ) {}

  start(nowMs: number): void {
    this.last = nowMs;
    this.accumulator = 0;
    this.running = true;
  }

  stop(): void {
    this.running = false;
  }

  /** Returns how many fixed steps should run for a frame rendered at `nowMs`. */
  tick(nowMs: number): number {
    if (!this.running) return 0;
    const elapsed = Math.max(0, (nowMs - this.last) / 1000);
    this.last = nowMs;
    // A large gap (tab switch, debugger pause) is discarded, not simulated.
    this.accumulator += Math.min(elapsed, 0.25);
    const maxAccumulated = this.stepSeconds * this.maxStepsPerFrame;
    if (this.accumulator > maxAccumulated) this.accumulator = maxAccumulated;
    let steps = 0;
    while (this.accumulator >= this.stepSeconds && steps < this.maxStepsPerFrame) {
      this.accumulator -= this.stepSeconds;
      steps += 1;
    }
    return steps;
  }

  get alpha(): number {
    return this.accumulator / this.stepSeconds;
  }
}
