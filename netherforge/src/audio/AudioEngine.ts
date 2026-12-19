import type { Settings } from '../config/settings';
import { clamp } from '../core/math';
import { logger } from '../core/logger';
import type { MusicTrack, SfxName } from '../game/events';
import { TRACKS, midiToFrequency, type TrackDef } from './tracks';

type AudioSettings = Settings['audio'];

interface ToneOptions {
  at: number;
  freq: number;
  endFreq?: number;
  dur: number;
  type?: OscillatorType;
  gain: number;
  attack?: number;
  dest?: AudioNode;
  sendDelay?: boolean;
  filterType?: BiquadFilterType;
  filterFreq?: number;
  filterQ?: number;
}

interface NoiseOptions {
  at: number;
  dur: number;
  gain: number;
  filterType: BiquadFilterType;
  freq: number;
  endFreq?: number;
  q?: number;
  attack?: number;
  dest?: AudioNode;
  sendDelay?: boolean;
}

const SFX_MIN_GAP: Partial<Record<SfxName, number>> = {
  rail: 0.06,
  flipper: 0.028,
  bumper: 0.035,
  sling: 0.035,
  creatureSpawn: 0.08,
  creatureFlee: 0.08,
};

const MAX_SFX_GAIN = 0.9;

/**
 * Dynamic arcade audio: all music and sound effects are synthesised at runtime
 * with the Web Audio API (no external assets). The audio context is only created
 * inside unlock(), which the app calls from a user gesture.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicVolume: GainNode | null = null;
  private sfxVolume: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private delay: DelayNode | null = null;
  private delaySend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private audio: AudioSettings;
  private paused = false;
  private track: MusicTrack = 'none';
  private stepIndex = 0;
  private nextStepTime = 0;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private readonly lastPlayed = new Map<SfxName, number>();

  constructor(audio: AudioSettings) {
    this.audio = { ...audio };
  }

  get isUnlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  get currentTrack(): MusicTrack {
    return this.track;
  }

  /** Must be called from a user gesture (click / keydown / gamepad button). */
  async unlock(): Promise<void> {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      try {
        this.ctx = new Ctor();
        this.buildGraph(this.ctx);
        this.startScheduler();
      } catch (error) {
        logger.warn('audio', 'Web Audio unavailable; continuing silently', {
          error: String(error),
        });
        this.ctx = null;
        return;
      }
    }
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        // Browsers can reject resume outside a gesture; next gesture retries.
      }
    }
    this.applyGains();
  }

  /** Applies live settings changes. */
  setAudioSettings(audio: AudioSettings): void {
    this.audio = { ...audio };
    this.applyGains();
  }

  /** Lowers music while paused (does not stop the scheduler). */
  setPaused(paused: boolean): void {
    this.paused = paused;
    this.applyGains();
  }

  setTrack(track: MusicTrack): void {
    if (track === this.track) return;
    this.track = track;
    this.stepIndex = 0;
    if (this.ctx) this.nextStepTime = this.ctx.currentTime + 0.07;
  }

  dispose(): void {
    if (this.timerId !== null) clearInterval(this.timerId);
    this.timerId = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }

  private buildGraph(ctx: AudioContext): void {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 22;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.2;
    compressor.connect(ctx.destination);

    this.master = ctx.createGain();
    this.master.connect(compressor);

    this.musicVolume = ctx.createGain();
    this.musicVolume.connect(this.master);
    this.sfxVolume = ctx.createGain();
    this.sfxVolume.connect(this.master);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 1;
    this.musicBus.connect(this.musicVolume);

    this.delay = ctx.createDelay(0.6);
    this.delay.delayTime.value = 0.24;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const wet = ctx.createGain();
    wet.gain.value = 0.38;
    this.delaySend = ctx.createGain();
    this.delaySend.gain.value = 0.38;
    this.delaySend.connect(this.delay);
    this.delay.connect(feedback);
    feedback.connect(this.delay);
    this.delay.connect(wet);
    wet.connect(this.musicVolume);

    // One second of white noise, reused by all noise-based effects.
    const length = Math.floor(ctx.sampleRate * 1);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buffer;

    this.applyGains();
  }

  private applyGains(): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.musicVolume || !this.sfxVolume) return;
    const now = ctx.currentTime;
    const set = (param: AudioParam, value: number): void => {
      param.cancelScheduledValues(now);
      param.setTargetAtTime(value, now, 0.025);
    };
    set(this.master.gain, this.audio.muted ? 0 : this.audio.master);
    set(this.musicVolume.gain, this.audio.music * (this.paused ? 0.22 : 1));
    set(this.sfxVolume.gain, this.audio.sfx);
  }

  // ------------------------------------------------------------------ scheduler

  private startScheduler(): void {
    if (this.timerId !== null) return;
    this.timerId = setInterval(this.schedulerTick, 25);
  }

  private readonly schedulerTick = (): void => {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || this.track === 'none') return;
    const def = TRACKS[this.track];
    const stepDur = 60 / def.bpm / 4;
    if (this.nextStepTime < ctx.currentTime - 0.25 || this.nextStepTime === 0) {
      this.nextStepTime = ctx.currentTime + 0.06;
    }
    let guard = 0;
    while (this.nextStepTime < ctx.currentTime + 0.12 && guard < 8) {
      const at = Math.max(this.nextStepTime, ctx.currentTime + 0.004);
      this.scheduleStep(def, this.stepIndex, at, stepDur);
      this.stepIndex = (this.stepIndex + 1) % 32;
      this.nextStepTime += stepDur;
      guard += 1;
    }
  };

  private scheduleStep(def: TrackDef, step: number, at: number, stepDur: number): void {
    if (!this.musicBus) return;
    const dest = this.musicBus;

    const bassOffset = def.bass[step];
    if (bassOffset !== undefined && bassOffset !== null) {
      this.tone({
        at,
        freq: midiToFrequency(def.root + bassOffset),
        dur: stepDur * 0.9,
        type: def.bassWave,
        gain: def.bassGain,
        dest,
        filterType: 'lowpass',
        filterFreq: def.bpm < 100 ? 520 : 760,
        filterQ: 2.5,
      });
    }

    const arpOffset = def.arp[step];
    if (arpOffset !== undefined && arpOffset !== null) {
      this.tone({
        at,
        freq: midiToFrequency(def.root + arpOffset),
        dur: stepDur * 1.15,
        type: def.leadWave,
        gain: def.leadGain,
        dest,
        sendDelay: true,
        filterType: 'lowpass',
        filterFreq: 3000,
        filterQ: 1.2,
      });
    }

    for (const chord of def.padChords) {
      if (chord.step !== step) continue;
      const padDur = stepDur * 16 * 0.98;
      for (const note of chord.notes) {
        this.tone({
          at,
          freq: midiToFrequency(def.root + note),
          dur: padDur,
          type: def.padWave,
          gain: def.padGain,
          attack: Math.min(0.25, stepDur * 2.2),
          dest,
          filterType: 'lowpass',
          filterFreq: 1000,
        });
      }
    }

    if (def.kickSteps.includes(step)) {
      this.tone({
        at,
        freq: 150,
        endFreq: 43,
        dur: 0.19,
        type: 'sine',
        gain: def.bpm < 100 ? 0.2 : 0.34,
        dest,
      });
    }
    if (def.snareSteps.includes(step)) {
      this.noise({ at, dur: 0.12, gain: 0.085, filterType: 'bandpass', freq: 1900, q: 0.8, dest });
      this.tone({ at, freq: 190, endFreq: 130, dur: 0.07, type: 'triangle', gain: 0.03, dest });
    }
    if (def.hatSteps.includes(step) && def.hatGain > 0) {
      const accent = step % 4 === 0 ? 1 : 0.62;
      this.noise({
        at,
        dur: 0.035,
        gain: def.hatGain * accent,
        filterType: 'highpass',
        freq: 7600,
        dest,
      });
    }
  }

  // -------------------------------------------------------------------- synth

  private tone(options: ToneOptions): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const dest = options.dest ?? this.sfxVolume;
    if (!dest) return;
    const attack = options.attack ?? 0.005;
    const at = Math.max(options.at, ctx.currentTime);
    const osc = ctx.createOscillator();
    osc.type = options.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(20, options.freq), at);
    if (options.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, options.endFreq),
        at + attack + options.dur,
      );
    }
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, options.gain), at + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + attack + options.dur);
    let node: AudioNode = osc;
    if (options.filterType) {
      const filter = ctx.createBiquadFilter();
      filter.type = options.filterType;
      filter.frequency.setValueAtTime(Math.max(40, options.filterFreq ?? 1200), at);
      filter.Q.value = options.filterQ ?? 1;
      node.connect(filter);
      node = filter;
    }
    node.connect(env);
    env.connect(dest);
    if (options.sendDelay && this.delaySend) env.connect(this.delaySend);
    osc.start(at);
    osc.stop(at + attack + options.dur + 0.04);
    osc.onended = () => {
      try {
        osc.disconnect();
        env.disconnect();
      } catch {
        // Already disconnected.
      }
    };
  }

  private noise(options: NoiseOptions): void {
    const ctx = this.ctx;
    const buffer = this.noiseBuffer;
    if (!ctx || !buffer) return;
    const dest = options.dest ?? this.sfxVolume;
    if (!dest) return;
    const attack = options.attack ?? 0.003;
    const at = Math.max(options.at, ctx.currentTime);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = options.filterType;
    filter.frequency.setValueAtTime(Math.max(30, options.freq), at);
    if (options.endFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(30, options.endFreq),
        at + attack + options.dur,
      );
    }
    filter.Q.value = options.q ?? 0.8;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, options.gain), at + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + attack + options.dur);
    src.connect(filter);
    filter.connect(env);
    env.connect(dest);
    if (options.sendDelay && this.delaySend) env.connect(this.delaySend);
    src.start(at, Math.random() * 0.5);
    src.stop(at + attack + options.dur + 0.04);
    src.onended = () => {
      try {
        src.disconnect();
        env.disconnect();
      } catch {
        // Already disconnected.
      }
    };
  }

  // ---------------------------------------------------------------------- sfx

  /** Plays a synthesised sound effect. Safe to call before unlock (no-op). */
  playSfx(name: SfxName, intensity = 1): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || !this.sfxVolume) return;
    const now = ctx.currentTime;
    const last = this.lastPlayed.get(name) ?? -10;
    const gap = SFX_MIN_GAP[name] ?? 0.008;
    if (now - last < gap) return;
    this.lastPlayed.set(name, now);
    const i = clamp(intensity, 0.15, 1) * MAX_SFX_GAIN;
    const at = now + 0.004;

    const t = (
      freq: number,
      endFreq: number,
      dur: number,
      type: OscillatorType,
      gain: number,
      delay = 0,
    ): void => {
      this.tone({ at: at + delay, freq, endFreq, dur, type, gain: gain * i });
    };
    const n = (
      dur: number,
      gain: number,
      filterType: BiquadFilterType,
      freq: number,
      q = 0.8,
      delay = 0,
      endFreq?: number,
    ): void => {
      this.noise({
        at: at + delay,
        dur,
        gain: gain * i,
        filterType,
        freq,
        q,
        ...(endFreq !== undefined ? { endFreq } : {}),
      });
    };
    const arp = (
      freqs: readonly number[],
      step: number,
      dur: number,
      gain: number,
      type: OscillatorType = 'triangle',
    ): void => {
      freqs.forEach((freq, index) => t(freq, freq, dur, type, gain, index * step));
    };

    switch (name) {
      case 'flipper':
        t(165, 68, 0.07, 'triangle', 0.26);
        n(0.028, 0.09, 'highpass', 1900);
        break;
      case 'launch':
        t(140, 540, 0.24, 'sawtooth', 0.16);
        n(0.2, 0.09, 'bandpass', 700, 1.2, 0, 1600);
        break;
      case 'rail':
        t(820, 520, 0.045, 'triangle', 0.055);
        n(0.02, 0.035, 'highpass', 2400);
        break;
      case 'bumper':
        t(330, 640, 0.085, 'square', 0.075);
        t(160, 78, 0.13, 'sine', 0.18);
        n(0.06, 0.075, 'bandpass', 1300, 1.1);
        break;
      case 'sling':
        t(235, 92, 0.085, 'sawtooth', 0.11);
        n(0.05, 0.09, 'bandpass', 760, 1);
        break;
      case 'target':
        t(760, 1020, 0.08, 'triangle', 0.11);
        t(1520, 1520, 0.09, 'sine', 0.05, 0.025);
        break;
      case 'seal':
        arp([523.25, 659.25, 783.99, 1046.5], 0.055, 0.2, 0.075, 'sine');
        break;
      case 'sigil':
        t(220, 220, 0.34, 'triangle', 0.085);
        arp([329.63, 440, 659.25], 0.06, 0.26, 0.06);
        break;
      case 'rotor':
        t(190, 132, 0.07, 'sawtooth', 0.075);
        n(0.035, 0.045, 'highpass', 3200);
        break;
      case 'creatureSpawn':
        // Rising, slightly detuned growl with a breathy band sweep.
        t(92, 184, 0.34, 'sawtooth', 0.12);
        t(138, 276, 0.3, 'triangle', 0.065, 0.04);
        n(0.24, 0.085, 'bandpass', 460, 1.3, 0, 980);
        n(0.16, 0.05, 'highpass', 2600, 0.8, 0.06);
        break;
      case 'creatureBanish':
        // Descending shriek answered by a bright banishment chime.
        t(760, 180, 0.22, 'sawtooth', 0.11);
        n(0.15, 0.11, 'bandpass', 1150, 1.1, 0, 480);
        arp([659.25, 880, 1108.73, 1318.51], 0.045, 0.2, 0.07, 'triangle');
        break;
      case 'creatureFlee':
        // Two-note snicker fading into smoke.
        t(392, 294, 0.13, 'triangle', 0.085);
        t(329.63, 196, 0.2, 'sine', 0.07, 0.11);
        n(0.2, 0.04, 'bandpass', 720, 1.2, 0.05, 320);
        break;
      case 'bossStart':
        t(58, 41, 1.25, 'sawtooth', 0.2);
        t(110, 55, 0.9, 'sine', 0.16);
        t(82.41, 164.81, 0.55, 'square', 0.055, 0.1);
        n(0.6, 0.1, 'lowpass', 320, 0.7, 0, 120);
        break;
      case 'bossHit':
        t(98, 44, 0.19, 'sawtooth', 0.19);
        t(620, 290, 0.075, 'square', 0.06);
        n(0.13, 0.13, 'bandpass', 520, 0.9);
        break;
      case 'bossDefeat':
        n(0.95, 0.22, 'lowpass', 900, 0.7, 0, 90);
        t(55, 27.5, 0.75, 'sine', 0.25);
        t(140, 55, 0.7, 'sawtooth', 0.12);
        arp([146.83, 174.61, 220, 293.66, 440, 587.33], 0.075, 0.9, 0.07, 'triangle');
        n(0.6, 0.06, 'highpass', 5200, 0.7, 0.05);
        break;
      case 'bossEscape':
        t(349.23, 82.41, 0.85, 'sine', 0.11);
        n(0.5, 0.075, 'bandpass', 360, 1.4, 0, 120);
        break;
      case 'ramp':
        arp([329.63, 415.3, 493.88, 659.25, 830.61, 987.77], 0.045, 0.2, 0.07);
        n(0.3, 0.07, 'bandpass', 600, 1.5, 0, 1900);
        break;
      case 'kicker':
        n(0.06, 0.16, 'lowpass', 320);
        t(118, 430, 0.19, 'sawtooth', 0.13, 0.05);
        break;
      case 'skillshot':
        arp([880, 1108.73, 1318.51, 1760, 2217.46], 0.055, 0.24, 0.075, 'triangle');
        n(0.28, 0.045, 'highpass', 5200, 0.7, 0.05);
        break;
      case 'drain':
        t(260, 52, 0.55, 'sawtooth', 0.125);
        t(130, 38, 0.6, 'sine', 0.12);
        n(0.4, 0.055, 'lowpass', 420, 0.7, 0, 120);
        break;
      case 'ballSave':
        arp([523.25, 783.99, 1046.5, 1318.51], 0.065, 0.26, 0.085, 'triangle');
        break;
      case 'multiball':
        {
          const chord = [146.83, 220, 293.66, 369.99];
          chord.forEach((freq) => {
            this.tone({
              at,
              freq,
              dur: 0.42,
              type: 'sawtooth',
              gain: 0.07 * i,
              filterType: 'lowpass',
              filterFreq: 1300,
            });
          });
          arp([440, 554.37, 659.25, 880, 1108.73, 1318.51], 0.07, 0.26, 0.075, 'sawtooth');
          n(0.55, 0.07, 'highpass', 4200);
        }
        break;
      case 'bonusStart':
        arp([523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98], 0.06, 0.3, 0.075, 'triangle');
        [261.63, 392, 523.25].forEach((freq) => {
          this.tone({ at, freq, dur: 0.55, type: 'sine', gain: 0.06 * i, attack: 0.03 });
        });
        break;
      case 'bonusEnd':
        arp([659.25, 783.99, 1046.5, 1318.51], 0.08, 0.34, 0.08, 'triangle');
        [329.63, 493.88, 659.25].forEach((freq) => {
          this.tone({ at, freq, dur: 0.5, type: 'sine', gain: 0.055 * i, attack: 0.03 });
        });
        break;
      case 'gameOver':
        arp([220, 196, 174.61, 146.83, 110, 82.41], 0.27, 0.7, 0.1, 'sawtooth');
        t(55, 36.71, 1.6, 'sine', 0.2, 0.1);
        n(0.9, 0.06, 'lowpass', 240, 0.7, 0.2);
        break;
      case 'tiltWarning':
        t(185, 165, 0.09, 'square', 0.1);
        t(185, 165, 0.09, 'square', 0.1, 0.14);
        break;
      case 'tilt':
        t(96, 68, 0.5, 'square', 0.13);
        t(48, 42, 0.55, 'sawtooth', 0.13);
        n(0.3, 0.1, 'lowpass', 220);
        break;
      case 'nudge':
        n(0.09, 0.14, 'lowpass', 180);
        t(74, 42, 0.1, 'sine', 0.13);
        break;
      case 'cache':
        arp([1046.5, 1318.51, 1567.98, 2093, 2637.02], 0.07, 0.32, 0.06, 'sine');
        n(0.32, 0.03, 'highpass', 6200, 0.7, 0.05);
        break;
      case 'bankComplete':
        arp([392, 523.25, 659.25, 783.99, 1046.5], 0.06, 0.3, 0.085, 'triangle');
        n(0.3, 0.055, 'highpass', 4600);
        break;
      case 'ballLost':
        arp([392, 329.63, 261.63, 196], 0.12, 0.34, 0.085, 'triangle');
        break;
      case 'extraBall':
        arp([659.25, 783.99, 987.77, 1318.51, 1567.98], 0.08, 0.34, 0.08, 'square');
        n(0.3, 0.045, 'highpass', 5000);
        break;
      case 'menuMove':
        t(640, 720, 0.045, 'triangle', 0.06);
        break;
      case 'menuConfirm':
        t(660, 660, 0.07, 'triangle', 0.075);
        t(990, 990, 0.11, 'triangle', 0.075, 0.065);
        break;
      case 'menuBack':
        t(440, 320, 0.09, 'triangle', 0.065);
        break;
      default:
        break;
    }
  }
}
