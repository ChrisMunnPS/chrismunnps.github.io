import { AudioEngine } from '../audio/AudioEngine';
import type { Settings } from '../config/settings';
import { SettingsStore } from '../config/SettingsStore';
import { FixedStepClock } from '../core/FixedStepClock';
import { logger } from '../core/logger';
import { clamp } from '../core/math';
import {
  readJson,
  resolveStorage,
  STORAGE_KEYS,
  writeJson,
  type StorageLike,
} from '../core/storage';
import type { GameEvent, MusicTrack } from '../game/events';
import { GameSession, sanitizeSavedRun, type SavedRun } from '../game/GameSession';
import { HighScoreStore } from '../game/highScores';
import { gamepadDisplayName, InputManager, type InputSnapshot } from '../input/InputManager';
import { Renderer } from '../render/Renderer';
import type { HudContext } from '../ui/Hud';
import { UI, type UIActions } from '../ui/UI';

const FIXED_DT = 1 / 240;
/** Seconds for the plunger meter to travel from 0 to 1 (skill window is 0.50 - 0.78). */
const CHARGE_SECONDS = 1.05;
const AUTOSAVE_INTERVAL_MS = 500;

/**
 * Application orchestrator. Owns persistence, the fixed-step game loop, input
 * routing, audio unlock and the bridge between the DOM UI, renderer and session.
 */
export class GameApp {
  private readonly storage: StorageLike;
  private readonly settingsStore: SettingsStore;
  private readonly scores: HighScoreStore;
  private settings: Settings;
  private readonly input: InputManager;
  private readonly session: GameSession;
  private readonly ui: UI;
  private readonly renderer: Renderer;
  private readonly audio: AudioEngine;

  private readonly clock = new FixedStepClock(FIXED_DT, 16);
  private started = false;
  private rafId = 0;
  private lastFrame = 0;
  private simActive = false;
  private launchCharge = 0;
  private launchLatched = false;
  private analogNudgeCooldown = 0;
  private lastUnlockAttempt = -Infinity;
  private lastAutosave = 0;
  private lastTrack: MusicTrack | null = null;
  private audioDucked = false;
  private resizeObserver: ResizeObserver | null = null;

  constructor(root: HTMLElement) {
    this.storage = resolveStorage();
    this.settingsStore = new SettingsStore(this.storage);
    this.scores = new HighScoreStore(this.storage);
    this.settings = this.settingsStore.get();
    this.input = new InputManager(() => this.settingsStore.get());
    this.session = new GameSession();
    this.audio = new AudioEngine(this.settings.audio);

    const actions: UIActions = {
      onStart: () => this.startNewGame(),
      onContinue: () => this.continueSaved(),
      onResume: () => this.resumeGame(),
      onRestart: () => this.restartGame(),
      onMainMenu: () => this.goMainMenu(),
      onPlayAgain: () => this.startNewGame(),
      setFullscreen: (want) => this.setFullscreen(want),
      playUiSound: (name) => this.audio.playSfx(name, 0.85),
    };
    this.ui = new UI(root, this.settingsStore, this.scores, this.input, actions);
    this.renderer = new Renderer(this.ui.canvas);
  }

  // ------------------------------------------------------------------ lifecycle

  start(): void {
    if (this.started) return;
    this.started = true;

    this.input.attach(window);
    this.settingsStore.subscribe((next) => this.onSettingsChanged(next));

    window.addEventListener('pointerdown', this.onFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', this.onFirstGesture, { capture: true });
    window.addEventListener('keydown', this.onGlobalKeyDown);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pagehide', this.onPageHide);
    window.addEventListener('beforeunload', this.onPageHide);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    document.addEventListener('fullscreenchange', this.onFullscreenChange);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.onResize());
      this.resizeObserver.observe(this.ui.canvas);
    }

    this.renderer.warmBackgrounds(this.session.main.def, this.session.bonus.def);
    this.onResize();
    this.ui.applySettingsUi(this.settings);
    this.ui.showMenu(this.loadSavedRun());
    this.syncTrack(true);

    this.lastFrame = performance.now();
    this.rafId = requestAnimationFrame(this.frame);
  }

  dispose(): void {
    if (!this.started) return;
    this.started = false;
    cancelAnimationFrame(this.rafId);
    this.persistRun();
    this.resizeObserver?.disconnect();
    this.input.detach(window);
    window.removeEventListener('pointerdown', this.onFirstGesture, { capture: true });
    window.removeEventListener('keydown', this.onFirstGesture, { capture: true });
    window.removeEventListener('keydown', this.onGlobalKeyDown);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pagehide', this.onPageHide);
    window.removeEventListener('beforeunload', this.onPageHide);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    document.removeEventListener('fullscreenchange', this.onFullscreenChange);
    this.audio.dispose();
  }

  // ------------------------------------------------------------------ main loop

  private readonly frame = (now: number): void => {
    this.rafId = requestAnimationFrame(this.frame);
    const raw = (now - this.lastFrame) / 1000;
    this.lastFrame = now;
    const dt = clamp(Number.isFinite(raw) ? raw : 0, 0, 0.05);
    this.tick(now, dt);
  };

  private tick(now: number, dt: number): void {
    const settings = this.settings;
    this.input.update();
    const snapshot = this.input.snapshot();

    // Controller hot-plug notices.
    for (const status of this.input.drainStatusEvents()) {
      const name = gamepadDisplayName(status.id);
      if (status.type === 'gamepad-connected') {
        this.ui.notify(`Controller connected: ${name}`);
      } else {
        this.ui.notify(`Controller disconnected: ${name}`);
      }
    }

    // UI mode navigation events (keyboard arrows/Enter/Esc + controller D-pad/A/B/Start).
    const overlayWasOpen = this.ui.isOverlayOpen;
    const uiEvents = this.input.drainUiEvents();
    if (uiEvents.length > 0) {
      this.ui.handleUiEvents(uiEvents, snapshot);
    }
    this.ui.updateControllerMonitor(this.input, snapshot);

    // Pause request from active gameplay (P / Esc / Start). `overlayWasOpen`
    // prevents the same key press that closed an overlay from re-opening it.
    if (
      !overlayWasOpen &&
      !this.ui.isOverlayOpen &&
      this.session.status === 'playing' &&
      snapshot.pressed.pause
    ) {
      this.pauseGame();
    }

    const playing = this.session.status === 'playing' && !this.ui.isOverlayOpen && !document.hidden;
    if (playing) {
      if (!this.simActive) {
        this.simActive = true;
        this.clock.start(now);
        this.analogNudgeCooldown = 0;
      }
      this.processGameplayInput(snapshot, dt);
      const steps = this.clock.tick(now);
      for (let i = 0; i < steps; i += 1) {
        if (this.session.status !== 'playing') break;
        this.session.step(FIXED_DT);
      }
      this.analogNudgeCooldown = Math.max(0, this.analogNudgeCooldown - dt);
      this.consumeEvents();
      if (this.session.status === 'playing' && now - this.lastAutosave >= AUTOSAVE_INTERVAL_MS) {
        this.persistRun();
      }
    } else if (this.simActive) {
      this.simActive = false;
      this.clock.stop();
      this.session.releaseInputs();
      this.launchCharge = 0;
    }

    this.syncAudioState();
    this.renderer.render(this.session, dt, this.launchCharge, settings);
    this.ui.updateHud(this.hudContext());
  }

  private processGameplayInput(snapshot: InputSnapshot, dt: number): void {
    const launchHeld = snapshot.down.launch;
    if (this.session.awaitingLaunch) {
      if (this.launchLatched) {
        // The plunger must be released before a new charge can begin.
        if (!launchHeld) this.launchLatched = false;
        this.launchCharge = 0;
      } else if (launchHeld) {
        this.launchCharge = Math.min(1, this.launchCharge + dt / CHARGE_SECONDS);
      } else if (snapshot.released.launch || snapshot.pressed.launch || this.launchCharge > 0) {
        // A very quick tap (pressed and released between frames) still fires weakly.
        const charge = Math.max(0.1, this.launchCharge);
        this.launchCharge = 0;
        if (this.session.launch(charge)) this.launchLatched = true;
      }
    } else {
      this.launchCharge = 0;
      this.launchLatched = launchHeld;
    }

    this.session.setFlipper('left', snapshot.down.leftFlipper);
    this.session.setFlipper('right', snapshot.down.rightFlipper);

    if (snapshot.pressed.nudgeLeft) this.session.nudge('left');
    else if (snapshot.pressed.nudgeRight) this.session.nudge('right');
    if (snapshot.pressed.nudgeForward) this.session.nudge('forward');

    if (this.analogNudgeCooldown <= 0) {
      if (Math.abs(snapshot.nudgeX) >= 0.55) {
        if (this.session.nudge(snapshot.nudgeX < 0 ? 'left' : 'right')) {
          this.analogNudgeCooldown = 0.34;
        }
      } else if (snapshot.nudgeY <= -0.6) {
        if (this.session.nudge('forward')) this.analogNudgeCooldown = 0.34;
      }
    }
  }

  private consumeEvents(): void {
    const events = this.session.drainEvents();
    if (events.length === 0) return;
    const settings = this.settings;
    for (const event of events) {
      switch (event.type) {
        case 'sfx':
          this.audio.playSfx(event.name, event.intensity ?? 1);
          break;
        case 'mode':
          this.renderer.resetCamera();
          break;
        case 'game-over':
          this.handleGameOver(event);
          break;
        default:
          break;
      }
      this.renderer.handleEvent(event, settings);
    }
  }

  // ---------------------------------------------------------------- transitions

  private afterRunStart(): void {
    this.simActive = false;
    this.clock.stop();
    this.launchCharge = 0;
    this.launchLatched = false;
    this.analogNudgeCooldown = 0;
    this.input.cancelCapture();
    this.renderer.clearTransient();
    this.renderer.resetCamera();
    this.audioDucked = false;
    this.audio.setPaused(false);
    this.persistRun();
  }

  private startNewGame(): void {
    this.ui.hide();
    this.session.newGame();
    this.afterRunStart();
  }

  private continueSaved(): void {
    const run = this.loadSavedRun();
    if (!run) {
      this.ui.notify('No suspended rite could be found.');
      return;
    }
    this.ui.hide();
    this.session.continueGame(run);
    this.afterRunStart();
  }

  private pauseGame(): void {
    if (this.session.status !== 'playing' || this.ui.isOverlayOpen) return;
    this.persistRun();
    this.launchCharge = 0;
    this.launchLatched = true;
    this.session.releaseInputs();
    this.ui.showPause(this.hudContext());
    this.syncAudioState();
  }

  private resumeGame(): void {
    if (this.session.status !== 'playing') return;
    this.ui.hide();
    this.lastFrame = performance.now();
    this.syncAudioState();
  }

  private restartGame(): void {
    this.ui.hide();
    this.startNewGame();
  }

  private goMainMenu(): void {
    if (this.session.status === 'playing') this.persistRun();
    this.ui.hide();
    this.session.releaseInputs();
    this.session.status = 'idle';
    this.session.mode = 'main';
    this.session.main.reset();
    this.session.bonus.reset();
    this.session.clearEvents();
    this.simActive = false;
    this.clock.stop();
    this.launchCharge = 0;
    this.launchLatched = false;
    this.renderer.clearTransient();
    this.renderer.resetCamera();
    this.audioDucked = false;
    this.audio.setPaused(false);
    this.ui.showMenu(this.loadSavedRun());
    this.syncTrack(true);
  }

  private handleGameOver(event: Extract<GameEvent, { type: 'game-over' }>): void {
    this.simActive = false;
    this.clock.stop();
    this.session.releaseInputs();
    this.launchCharge = 0;
    this.clearSavedRun();
    this.audioDucked = false;
    this.audio.setPaused(false);
    this.ui.showGameOver({
      score: event.score,
      cycle: event.cycle,
      bossDefeats: event.bossDefeats,
      bestCombo: this.session.scoring.bestCombo,
      qualifies: this.scores.qualifies(event.score),
    });
  }

  // ------------------------------------------------------------------ persistence

  private loadSavedRun(): SavedRun | null {
    return readJson(this.storage, STORAGE_KEYS.savedRun, (raw) => sanitizeSavedRun(raw));
  }

  private persistRun(): void {
    if (this.session.status !== 'playing') return;
    writeJson(this.storage, STORAGE_KEYS.savedRun, this.session.exportSavedRun());
    this.lastAutosave = performance.now();
  }

  private clearSavedRun(): void {
    writeJson(this.storage, STORAGE_KEYS.savedRun, null);
    this.lastAutosave = 0;
  }

  // ------------------------------------------------------------------ settings / audio

  private onSettingsChanged(next: Settings): void {
    this.settings = next;
    this.audio.setAudioSettings(next.audio);
    this.renderer.resize(next.graphics.quality);
    this.ui.applySettingsUi(next);
  }

  private hudContext(): HudContext {
    const hud = this.session.getHud();
    return {
      hud,
      highScore: Math.max(this.scores.highScore(), hud.score),
      launchCharge: this.launchCharge,
      controllerName: this.input.activeControllerName,
      muted: this.settings.audio.muted,
    };
  }

  private musicForState(): MusicTrack {
    if (this.session.status === 'idle') return 'menu';
    return this.session.desiredMusicTrack;
  }

  private syncTrack(force = false): void {
    const track = this.musicForState();
    if (!force && track === this.lastTrack) return;
    this.lastTrack = track;
    this.audio.setTrack(track);
  }

  private syncAudioState(): void {
    this.syncTrack();
    const ducked = this.session.status === 'playing' && (this.ui.isOverlayOpen || document.hidden);
    if (ducked !== this.audioDucked) {
      this.audioDucked = ducked;
      this.audio.setPaused(ducked);
    }
  }

  /**
   * Must only be called from within a real user-gesture handler (keydown /
   * pointerdown). Calling it from animation frames is blocked by autoplay
   * policy and would consume the throttle meant for the next gesture.
   */
  private tryUnlockAudio(): void {
    if (this.audio.isUnlocked) return;
    const now = performance.now();
    if (now - this.lastUnlockAttempt < 120) return;
    this.lastUnlockAttempt = now;
    void this.audio.unlock().catch(() => undefined);
  }

  private readonly onFirstGesture = (): void => {
    this.tryUnlockAudio();
  };

  private readonly onGlobalKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }
    if (this.input.isCapturing) return;
    if (event.code === 'KeyM' && !this.isKeyBound(event.code)) {
      this.ui.toggleMute();
    } else if (event.code === 'KeyF' && !this.isKeyBound(event.code)) {
      this.setFullscreen(!document.fullscreenElement);
    }
  };

  private isKeyBound(code: string): boolean {
    const keyboard = this.settings.keyboard;
    return Object.values(keyboard).some((codes) => codes.includes(code));
  }

  // ------------------------------------------------------------------ fullscreen

  private setFullscreen(want: boolean): void {
    const el = document.documentElement;
    try {
      if (want) {
        if (document.fullscreenElement) return;
        if (typeof el.requestFullscreen !== 'function') {
          this.ui.notify('Fullscreen is not supported by this browser.');
          this.ui.refreshSettingsIfOpen();
          return;
        }
        void el.requestFullscreen().catch((error: unknown) => {
          logger.warn('display', 'Fullscreen request failed', { error: String(error) });
          this.ui.notify('Fullscreen was blocked by the browser.');
          this.ui.refreshSettingsIfOpen();
        });
      } else if (document.fullscreenElement) {
        if (typeof document.exitFullscreen === 'function') {
          void document.exitFullscreen().catch((error: unknown) => {
            logger.warn('display', 'Exit fullscreen failed', { error: String(error) });
          });
        }
      }
    } catch (error) {
      logger.warn('display', 'Fullscreen is unavailable', { error: String(error) });
      this.ui.notify('Fullscreen is not available right now.');
      this.ui.refreshSettingsIfOpen();
    }
  }

  private readonly onFullscreenChange = (): void => {
    const isFs = Boolean(document.fullscreenElement);
    if (this.settingsStore.get().graphics.fullscreen !== isFs) {
      this.settingsStore.update((draft) => {
        draft.graphics.fullscreen = isFs;
      });
    }
    this.ui.applySettingsUi(this.settingsStore.get());
    this.ui.refreshSettingsIfOpen();
    this.onResize();
  };

  // ------------------------------------------------------------------ window events

  private readonly onResize = (): void => {
    this.renderer.resize(this.settings.graphics.quality);
  };

  private readonly onWindowBlur = (): void => {
    if (!this.started) return;
    if (this.session.status === 'playing' && !this.ui.isOverlayOpen) {
      this.pauseGame();
    } else if (this.session.status === 'playing') {
      this.persistRun();
    }
  };

  private readonly onVisibilityChange = (): void => {
    if (document.hidden) {
      if (this.session.status === 'playing') this.persistRun();
      this.input.clearHeld();
      if (this.simActive) {
        this.simActive = false;
        this.clock.stop();
        this.session.releaseInputs();
        this.launchCharge = 0;
      }
      this.audioDucked = true;
      this.audio.setPaused(true);
    } else {
      this.lastFrame = performance.now();
    }
  };

  private readonly onPageHide = (): void => {
    this.persistRun();
  };
}
