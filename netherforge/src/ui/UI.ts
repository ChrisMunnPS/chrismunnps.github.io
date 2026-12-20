import {
  GAME_ACTIONS,
  triggerThreshold,
  type ControllerBindings,
  type GameAction,
  type GraphicsQuality,
  type Settings,
} from '../config/settings';
import type { SettingsStore } from '../config/SettingsStore';
import type { SfxName } from '../game/events';
import type { SavedRun } from '../game/GameSession';
import {
  MAX_NAME_LENGTH,
  sanitizeName,
  type HighScoreEntry,
  type HighScoreStore,
} from '../game/highScores';
import type { CapturedBinding, InputManager, InputSnapshot, UiAction } from '../input/InputManager';
import { CompactHud, LeftHud, RightHud, type HudContext } from './Hud';
import {
  EM_DASH,
  append,
  clear,
  h,
  primaryButton,
  secondaryButton,
  setText,
  setWidth,
} from './dom';

export interface GameOverSummary {
  score: number;
  cycle: number;
  bossDefeats: number;
  bestCombo: number;
  qualifies: boolean;
}

export interface UIActions {
  onStart(): void;
  onContinue(): void;
  onResume(): void;
  onRestart(): void;
  onMainMenu(): void;
  onPlayAgain(): void;
  setFullscreen(want: boolean): void;
  playUiSound(name: SfxName): void;
}

export type ScreenName =
  'none' | 'menu' | 'scores' | 'howto' | 'about' | 'settings' | 'pause' | 'gameover';
type SettingsTab = 'audio' | 'video' | 'access' | 'keys' | 'controller';

interface CaptureInfo {
  kind: 'key' | 'controller';
  action?: GameAction;
  slot?: number;
  bindingKey?: keyof ControllerBindings;
}

const ACTION_LABELS: Record<GameAction, string> = {
  leftFlipper: 'Left Flipper',
  rightFlipper: 'Right Flipper',
  launch: 'Launch Plunger',
  nudgeLeft: 'Nudge Left',
  nudgeRight: 'Nudge Right',
  nudgeForward: 'Nudge Forward',
  pause: 'Pause / Menu',
};

const CONTROLLER_ACTIONS: readonly (keyof ControllerBindings)[] = [
  'leftFlipper',
  'rightFlipper',
  'launch',
  'pause',
  'dpadUp',
  'dpadDown',
  'dpadLeft',
  'dpadRight',
];

const CONTROLLER_LABELS: Record<keyof ControllerBindings, string> = {
  leftFlipper: 'Left Flipper',
  rightFlipper: 'Right Flipper',
  launch: 'Launch Plunger',
  pause: 'Pause / Menu',
  dpadUp: 'Menu Up',
  dpadDown: 'Menu Down',
  dpadLeft: 'Menu Left',
  dpadRight: 'Menu Right',
};

const SETTINGS_TABS: readonly { id: SettingsTab; label: string; icon: string }[] = [
  { id: 'audio', label: 'Audio', icon: '\u266a' },
  { id: 'video', label: 'Video', icon: '\u25a3' },
  { id: 'access', label: 'Access', icon: '\u25c9' },
  { id: 'keys', label: 'Keys', icon: '\u2328' },
  { id: 'controller', label: 'Pad', icon: '\u25ce' },
];

const KEY_LABELS: Record<string, string> = {
  ArrowLeft: '\u2190',
  ArrowRight: '\u2192',
  ArrowUp: '\u2191',
  ArrowDown: '\u2193',
  Space: 'SPACE',
  Enter: 'ENTER',
  NumpadEnter: 'NUM ENTER',
  Escape: 'ESC',
  Tab: 'TAB',
  Backspace: 'BKSP',
  ShiftLeft: 'L SHIFT',
  ShiftRight: 'R SHIFT',
  ControlLeft: 'L CTRL',
  ControlRight: 'R CTRL',
  AltLeft: 'L ALT',
  AltRight: 'R ALT',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Semicolon: ';',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Minus: '-',
  Equal: '=',
  Backquote: '`',
};

export function formatKeyCode(code: string): string {
  if (KEY_LABELS[code]) return KEY_LABELS[code]!;
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return `NUM ${code.slice(6).toUpperCase()}`;
  return code.toUpperCase().slice(0, 14);
}

const PAD_BUTTON_LABELS: Record<number, string> = {
  0: 'A',
  1: 'B',
  2: 'X',
  3: 'Y',
  4: 'LB',
  5: 'RB',
  6: 'LT',
  7: 'RT',
  8: 'BACK',
  9: 'START',
  10: 'L STICK',
  11: 'R STICK',
  12: 'D-PAD \u2191',
  13: 'D-PAD \u2193',
  14: 'D-PAD \u2190',
  15: 'D-PAD \u2192',
};

export function formatControllerButton(index: number): string {
  return PAD_BUTTON_LABELS[index] ?? `BTN ${index}`;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * DOM overlay + HUD controller. Owns the cabinet shell, all menus, settings
 * and focus handling. Uses textContent exclusively for dynamic data.
 */
export class UI {
  readonly canvas: HTMLCanvasElement;
  private readonly root: HTMLElement;
  private readonly store: SettingsStore;
  private readonly scores: HighScoreStore;
  private readonly input: InputManager;
  private readonly actions: UIActions;

  private readonly screensEl: HTMLElement;
  private readonly hintEl: HTMLElement;
  private readonly toastEl: HTMLElement;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly muteBtn: HTMLButtonElement;
  private readonly fullscreenBtn: HTMLButtonElement;
  private readonly leftHud = new LeftHud();
  private readonly rightHud = new RightHud();
  private readonly compactHud = new CompactHud();

  private screen: ScreenName = 'none';
  private subReturn: 'menu' | 'pause' = 'menu';
  private savedRun: SavedRun | null = null;
  private pauseHud: HudContext | null = null;
  private gameOver: GameOverSummary | null = null;
  private gameOverSubmit: (() => void) | null = null;

  private settingsTab: SettingsTab = 'audio';
  private captureInfo: CaptureInfo | null = null;
  private settingsMessage: { text: string; tone: 'info' | 'error' } | null = null;
  private captureBar: HTMLElement | null = null;
  private captureBarText: HTMLElement | null = null;
  private controllerMonitor: {
    name: HTMLElement;
    threshold: HTMLElement;
    ltFill: HTMLElement;
    rtFill: HTMLElement;
    lxFill: HTMLElement;
    lyFill: HTMLElement;
    ltText: HTMLElement;
    rtText: HTMLElement;
    lxText: HTMLElement;
    lyText: HTMLElement;
  } | null = null;

  constructor(
    root: HTMLElement,
    store: SettingsStore,
    scores: HighScoreStore,
    input: InputManager,
    actions: UIActions,
  ) {
    this.root = root;
    this.store = store;
    this.scores = scores;
    this.input = input;
    this.actions = actions;

    root.className = 'nf-app';
    const settings = store.get();
    const canvas = h('canvas', {
      cls: 'game-canvas',
      attrs: {
        id: 'game-canvas',
        width: 480,
        height: 800,
        tabindex: 0,
        role: 'img',
        'aria-label':
          'NETHERFORGE playfield. A dark gothic pinball table with bumpers, flippers, targets and a boss called the Hollow Star.',
      },
    });
    this.canvas = canvas;

    this.muteBtn = h('button', {
      cls: 'chrome-btn',
      text: settings.audio.muted ? 'SOUND OFF' : 'SOUND ON',
      attrs: { type: 'button', 'aria-pressed': settings.audio.muted },
    });
    this.muteBtn.addEventListener('click', () => this.toggleMute());

    this.fullscreenBtn = h('button', {
      cls: 'chrome-btn',
      text: 'FULLSCREEN',
      attrs: { type: 'button', 'aria-pressed': settings.graphics.fullscreen },
    });
    this.fullscreenBtn.addEventListener('click', () => {
      this.actions.setFullscreen(!document.fullscreenElement);
    });

    this.screensEl = h('div', { cls: 'screens', attrs: { id: 'screens' } });
    this.hintEl = h('div', { cls: 'hint-text', attrs: { 'aria-live': 'off' } });
    this.toastEl = h('div', {
      cls: 'toast hidden',
      attrs: { role: 'status', 'aria-live': 'polite' },
    });

    const scanlines = h('div', { cls: 'scanlines', attrs: { 'aria-hidden': 'true' } });
    const screenWrap = h('div', { cls: 'screen-wrap' }, [canvas, scanlines, this.screensEl]);

    const leftRail = h(
      'aside',
      { cls: 'rail rail-left', attrs: { 'aria-label': 'Score and status' } },
      [
        this.leftHud.root,
        h('div', { cls: 'rail-stamp' }, [
          h('span', { text: 'NETHERFORGE PINBALL' }),
          h('span', { text: 'BUILD 1.1.1 \u00b7 RITE OF THE HOLLOW STAR' }),
        ]),
      ],
    );

    const controlsCard = h(
      'section',
      { cls: 'controls-card', attrs: { 'aria-label': 'Controls' } },
      [
        h('div', { cls: 'hud-label', text: 'QUICK CONTROLS' }),
        this.controlRow('Flippers', '\u2190 / \u2192 or A / D', 'LT / RT'),
        this.controlRow('Launch', 'Hold SPACE, release', 'A (hold, release)'),
        this.controlRow('Nudge', 'Z / X / \u2193', 'Left stick'),
        this.controlRow('Pause', 'P / ESC', 'START'),
        h('div', { cls: 'hud-note', text: 'Remap every key and controller button in Settings.' }),
      ],
    );

    const rightRail = h(
      'aside',
      { cls: 'rail rail-right', attrs: { 'aria-label': 'Objectives and modifiers' } },
      [this.rightHud.root, controlsCard],
    );

    const compactTop = h('div', { cls: 'compact-dock compact-dock-top' }, [this.compactHud.top]);
    const compactBottom = h('div', { cls: 'compact-dock compact-dock-bottom' }, [
      this.compactHud.bottom,
    ]);

    const stage = h('section', { cls: 'stage', attrs: { 'aria-label': 'Playfield' } }, [
      compactTop,
      screenWrap,
      this.toastEl,
      compactBottom,
    ]);

    const topbar = h('header', { cls: 'topbar' }, [
      h('div', { cls: 'topbar-brand' }, [
        h('span', { cls: 'sigil', attrs: { 'aria-hidden': 'true' }, text: '\u2726' }),
        h('span', { cls: 'topbar-title', text: 'NETHERFORGE' }),
        h('span', { cls: 'topbar-sub', text: 'RITE OF THE HOLLOW STAR' }),
      ]),
      h('div', { cls: 'topbar-actions' }, [this.muteBtn, this.fullscreenBtn]),
    ]);

    const footer = h('footer', { cls: 'bottombar' }, [
      h('span', { cls: 'footer-mark', text: 'ARCADE RITE \u00b7 SINGLE PLAYER' }),
      this.hintEl,
    ]);

    clear(root);
    append(
      root,
      h('div', { cls: 'ambient', attrs: { 'aria-hidden': 'true' } }),
      topbar,
      h('main', { cls: 'cabinet' }, [leftRail, stage, rightRail]),
      footer,
    );
    this.applySettingsUi(settings);
  }

  private controlRow(action: string, keys: string, pad: string): HTMLElement {
    return h('div', { cls: 'control-row' }, [
      h('span', { cls: 'control-action', text: action }),
      h('span', { cls: 'control-keys', text: keys }),
      h('span', { cls: 'control-pad', text: pad }),
    ]);
  }

  get currentScreen(): ScreenName {
    return this.screen;
  }

  get isOverlayOpen(): boolean {
    return this.screen !== 'none';
  }

  /** Applies label/class updates after settings change. */
  applySettingsUi(settings: Settings): void {
    this.root.classList.toggle('a11y-reduced-motion', settings.accessibility.reducedMotion);
    this.root.classList.toggle('a11y-high-contrast', settings.accessibility.highContrast);
    this.root.classList.toggle('a11y-reduced-flashing', settings.accessibility.reducedFlashing);
    this.root.classList.toggle('a11y-colorblind', settings.accessibility.colorBlindPatterns);
    setText(this.muteBtn, settings.audio.muted ? 'SOUND OFF' : 'SOUND ON');
    this.muteBtn.setAttribute('aria-pressed', String(settings.audio.muted));
    const isFs = typeof document !== 'undefined' && Boolean(document.fullscreenElement);
    setText(this.fullscreenBtn, isFs ? 'EXIT FULLSCREEN' : 'FULLSCREEN');
    this.fullscreenBtn.setAttribute('aria-pressed', String(isFs));
  }

  toggleMute(): void {
    const muted = this.store.update((draft) => {
      draft.audio.muted = !draft.audio.muted;
    }).audio.muted;
    if (!muted) this.actions.playUiSound('menuConfirm');
  }

  /** Non-blocking status message (controller plugged in, fullscreen errors, etc.). */
  notify(text: string, durationMs = 2800): void {
    if (this.toastTimer !== null) clearTimeout(this.toastTimer);
    this.toastEl.textContent = text;
    this.toastEl.classList.remove('hidden');
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.add('hidden');
      this.toastTimer = null;
    }, durationMs);
  }

  /** Re-renders the open settings panel after an external setting change (e.g. fullscreen). */
  refreshSettingsIfOpen(): void {
    if (this.screen !== 'settings') return;
    const active = document.activeElement;
    const focusSelector = active instanceof HTMLElement && active.id ? `#${active.id}` : undefined;
    this.renderSettings('settings', focusSelector);
  }

  // ------------------------------------------------------------------ HUD

  updateHud(ctx: HudContext): void {
    this.leftHud.update(ctx);
    this.rightHud.update(ctx);
    this.compactHud.update(ctx);
    this.updateHint(ctx.hud);
  }

  private updateHint(hud: HudContext['hud']): void {
    let text: string;
    if (this.screen === 'pause') {
      text = 'P / ESC or START resumes the rite';
    } else if (this.screen === 'settings') {
      text = this.captureInfo
        ? 'Press a key or controller button to bind it \u00b7 ESC / B cancels'
        : 'Arrows / D-pad navigate \u00b7 Enter / A select \u00b7 ESC / B back';
    } else if (this.screen !== 'none') {
      text = 'Arrows / D-pad navigate \u00b7 Enter / A select \u00b7 ESC / B back';
    } else if (hud.mode === 'bonus') {
      text = 'Bonus rite: keep the ball alive and smash the vault for points';
    } else if (hud.awaitingLaunch) {
      text = 'Hold LAUNCH (Space / A) to charge \u00b7 release in the gold window for a skill shot';
    } else if (hud.creatureCount > 0) {
      text =
        hud.creatureCount === 1
          ? 'An imp is loose \u00b7 strike it with the ball to banish it for bonus points'
          : 'Imps are loose \u00b7 strike them with the ball to banish them for bonus points';
    } else {
      text =
        'Flippers \u2190 \u2192 or A/D / LT RT \u00b7 Nudge Z X \u2193 or left stick \u00b7 Pause P / ESC / START';
    }
    setText(this.hintEl, text);
  }

  // --------------------------------------------------------------- browsing

  private focusInitial(): void {
    const target =
      this.screensEl.querySelector<HTMLElement>('[data-autofocus]') ?? this.focusables()[0] ?? null;
    target?.focus({ preventScroll: true });
  }

  private focusables(): HTMLElement[] {
    const nodes = Array.from(
      this.screensEl.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled])',
      ),
    );
    return nodes.filter((el) => {
      if (el.closest('.hidden')) return false;
      if (el.tabIndex < 0) return false;
      const rects = el.getClientRects();
      return rects.length > 0;
    });
  }

  private mount(
    card: HTMLElement,
    overlayClass: string,
    screen: ScreenName,
    preserveCapture = false,
  ): void {
    const active = document.activeElement;
    if (active instanceof HTMLElement && this.screensEl.contains(active)) active.blur();
    this.screen = screen;
    if (!preserveCapture) {
      this.input.cancelCapture();
      this.captureInfo = null;
    }
    this.input.setUIMode(true);
    this.input.drainUiEvents();
    clear(this.screensEl);
    const overlay = h(
      'div',
      {
        cls: `overlay ${overlayClass}`,
      },
      [card],
    );
    overlay.addEventListener(
      'click',
      (event) => {
        const target = event.target instanceof Element ? event.target.closest('button') : null;
        if (!(target instanceof HTMLButtonElement) || target.disabled) return;
        const sound = target.dataset['sound'];
        this.actions.playUiSound(
          sound === 'menuBack' ? 'menuBack' : sound === 'menuMove' ? 'menuMove' : 'menuConfirm',
        );
      },
      true,
    );
    this.screensEl.appendChild(overlay);
    this.focusInitial();
  }

  hide(): void {
    this.screen = 'none';
    this.input.cancelCapture();
    this.captureInfo = null;
    this.settingsMessage = null;
    this.controllerMonitor = null;
    this.captureBar = null;
    this.captureBarText = null;
    this.gameOverSubmit = null;
    const active = document.activeElement;
    if (active instanceof HTMLElement && this.screensEl.contains(active)) active.blur();
    this.input.setUIMode(false);
    this.input.drainUiEvents();
    clear(this.screensEl);
  }

  // ------------------------------------------------------------------ menu

  showMenu(savedRun: SavedRun | null): void {
    this.subReturn = 'menu';
    this.savedRun = savedRun;
    this.settingsMessage = null;
    this.controllerMonitor = null;
    this.captureBar = null;
    this.captureBarText = null;
    this.gameOverSubmit = null;
    this.pauseHud = null;
    const card = h('div', { cls: 'overlay-card menu-card' });
    const brand = h('div', { cls: 'brand-block' }, [
      h('div', { cls: 'eyebrow', text: 'AN ORIGINAL ARCADE RITE' }),
      h('h1', { cls: 'logo', attrs: { 'aria-label': 'Netherforge' } }, [
        h('span', { cls: 'logo-main', text: 'NETHER' }),
        h('span', { cls: 'logo-accent', text: 'FORGE' }),
      ]),
      h('div', { cls: 'tagline', text: 'RITE OF THE HOLLOW STAR' }),
      h('div', { cls: 'logo-rule', attrs: { 'aria-hidden': 'true' } }),
    ]);
    const menu = h('nav', { cls: 'menu-list', attrs: { 'aria-label': 'Main menu' } });
    const start = primaryButton('START RITE', () => this.actions.onStart(), 'btn-hero');
    start.dataset['autofocus'] = '';
    menu.appendChild(start);
    if (savedRun) {
      const summary = `CYCLE ${savedRun.cycle} \u00b7 ${savedRun.ballsLeft} BALL${savedRun.ballsLeft === 1 ? '' : 'S'} \u00b7 SCORE ${savedRun.score.toLocaleString('en-US')}`;
      const cont = primaryButton(
        'CONTINUE RITE',
        () => this.actions.onContinue(),
        'btn-hero btn-continue',
      );
      cont.setAttribute('aria-description', summary);
      menu.appendChild(
        h('div', { cls: 'menu-continue' }, [
          cont,
          h('div', { cls: 'menu-continue-note', text: summary }),
        ]),
      );
    }
    menu.append(
      secondaryButton('HIGH SCORES', () => this.showScores()),
      secondaryButton('HOW TO PLAY', () => this.showHowTo()),
      secondaryButton('SETTINGS', () => this.showSettings('menu')),
      secondaryButton('ABOUT', () => this.showAbout()),
    );
    card.append(
      brand,
      menu,
      h('p', { cls: 'menu-footnote' }, [
        'Hold ',
        h('kbd', { text: 'SPACE' }),
        ' / ',
        h('kbd', { text: 'A' }),
        ' to charge the plunger. Release inside the gold window for a ',
        h('strong', { text: '+15,000' }),
        ' skill shot.',
      ]),
    );
    this.mount(card, 'overlay-menu', 'menu');
  }

  private subHeader(eyebrow: string, title: string): HTMLElement {
    return h('header', { cls: 'sub-header' }, [
      h('div', { cls: 'eyebrow', text: eyebrow }),
      h('h2', { cls: 'screen-title', text: title }),
    ]);
  }

  private backButton(label = 'BACK'): HTMLButtonElement {
    const btn = secondaryButton(label, () => this.goBack());
    btn.dataset['sound'] = 'menuBack';
    return btn;
  }

  private showSub(card: HTMLElement, cls: string, screen: ScreenName): void {
    this.mount(card, cls, screen);
  }

  /** Clears settings-page transient DOM references before rendering another subpage. */
  private clearSettingsTransient(): void {
    this.controllerMonitor = null;
    this.captureBar = null;
    this.captureBarText = null;
  }

  private scoreTable(highlightRank = 0): HTMLElement {
    const entries = this.scores.all();
    const wrap = h('div', { cls: 'score-table-wrap' });
    if (entries.length === 0) {
      wrap.appendChild(
        h('p', {
          cls: 'empty-note',
          text: 'No names are carved into the forge yet. Be the first legend.',
        }),
      );
      return wrap;
    }
    const table = h('table', { cls: 'score-table' }, [
      h('thead', {}, [
        h('tr', {}, [
          h('th', { text: '#' }),
          h('th', { text: 'SEEKER' }),
          h('th', { text: 'SCORE' }),
          h('th', { text: 'CYCLE' }),
          h('th', { text: 'DATE' }),
        ]),
      ]),
    ]);
    const tbody = h('tbody');
    entries.forEach((entry: HighScoreEntry, i: number) => {
      const row = h(
        'tr',
        {
          cls: highlightRank === i + 1 ? 'score-row-new' : '',
        },
        [
          h('td', { cls: 'cell-rank', text: String(i + 1) }),
          h('td', { cls: 'cell-name', text: entry.name }),
          h('td', { cls: 'cell-score', text: entry.score.toLocaleString('en-US') }),
          h('td', { cls: 'cell-cycle', text: String(entry.cycle) }),
          h('td', { cls: 'cell-date', text: entry.date || EM_DASH }),
        ],
      );
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    return wrap;
  }

  showScores(): void {
    const card = h('div', { cls: 'overlay-card list-card' }, [
      this.subHeader('HALL OF SEEKERS', 'HIGH SCORES'),
      this.scoreTable(),
      h('div', { cls: 'overlay-actions' }, [this.backButton()]),
    ]);
    const back = card.querySelector<HTMLButtonElement>('.overlay-actions button');
    if (back) back.dataset['autofocus'] = '';
    this.showSub(card, 'overlay-page', 'scores');
  }

  showAbout(): void {
    const card = h('div', { cls: 'overlay-card list-card' }, [
      this.subHeader('ABOUT THIS RITE', 'NETHERFORGE'),
      h('div', { cls: 'prose' }, [
        h('p', {
          text: 'NETHERFORGE: Rite of the Hollow Star is an original browser pinball game. Climb a three-storey gothic-machine playfield, light the Cinder, Eclipse and Hollow banks, raid the Null Vault bonus table and banish the Hollow Star before its timer runs dry.',
        }),
        h('p', {
          text: 'Every pixel is drawn procedurally on a 2D canvas and every sound is synthesised live with the Web Audio API. There are no image, font, music or sound downloads, no accounts and no backend. Your settings, high scores and suspended run stay in this browser.',
        }),
      ]),
      h('dl', { cls: 'fact-list' }, [
        h('dt', { text: 'VERSION' }),
        h('dd', { text: '1.1.1 \u2014 "Imps" release' }),
        h('dt', { text: 'STACK' }),
        h('dd', { text: 'TypeScript, HTML5 Canvas 2D, Web Audio, DOM overlays, Vite' }),
        h('dt', { text: 'CONTROLS' }),
        h('dd', { text: 'Keyboard, W3C Standard Gamepad, full remapping' }),
        h('dt', { text: 'LICENCE' }),
        h('dd', { text: 'MIT \u2014 see LICENSE in the repository' }),
      ]),
      h('div', { cls: 'overlay-actions' }, [this.backButton()]),
    ]);
    const back = card.querySelector<HTMLButtonElement>('.overlay-actions button');
    if (back) back.dataset['autofocus'] = '';
    this.showSub(card, 'overlay-page', 'about');
  }

  showHowTo(returnTo: 'menu' | 'pause' = 'menu'): void {
    this.subReturn = returnTo;
    const controlsRows: [string, string, string][] = [
      ['Left flipper', '\u2190 / A', 'Left trigger (LT)'],
      ['Right flipper', '\u2192 / D', 'Right trigger (RT)'],
      ['Launch plunger', 'Hold SPACE, release', 'Hold A, release'],
      ['Nudge table', 'Z (left) \u00b7 X (right) \u00b7 \u2193 (forward)', 'Left stick'],
      ['Pause', 'P / ESC', 'START'],
      ['Menus', 'Arrows + ENTER / SPACE \u00b7 ESC back', 'D-pad + A \u00b7 B back'],
    ];
    const controlsTable = h('table', { cls: 'info-table' }, [
      h('thead', {}, [
        h('tr', {}, [
          h('th', { text: 'ACTION' }),
          h('th', { text: 'KEYBOARD' }),
          h('th', { text: 'CONTROLLER' }),
        ]),
      ]),
      h(
        'tbody',
        {},
        controlsRows.map(([action, keys, pad]) =>
          h('tr', {}, [h('td', { text: action }), h('td', { text: keys }), h('td', { text: pad })]),
        ),
      ),
    ]);
    const objectives: [string, string][] = [
      [
        'CINDER BANK',
        'Light all 3 Pyre targets. Each completion adds one forge charge (max 3). At 3 charges the forge erupts into Forge Multiball with up to 5 balls.',
      ],
      [
        'ECLIPSE SEALS',
        'Light all 3 Eclipse targets to open the gate to THE NULL VAULT, a 22-second bonus table with its own bumpers, slings and shards. The ball then returns to the main table.',
      ],
      [
        'HOLLOW SIGILS',
        'Light all 3 Sigil targets to summon THE HOLLOW STAR. Strike it 5 times (plus 2 per cycle) before its timer expires to banish it and earn 50,000 points.',
      ],
    ];
    const card = h('div', { cls: 'overlay-card howto-card' }, [
      this.subHeader('SURVIVAL GUIDE', 'HOW TO PLAY'),
      h('section', { cls: 'howto-section' }, [
        h('h3', { text: 'CONTROLS' }),
        controlsTable,
        h('p', {
          cls: 'howto-note',
          text: 'The left stick nudges with a deadzone. Every keyboard binding and controller button can be remapped, with trigger sensitivity and deadzone sliders in Settings.',
        }),
      ]),
      h('section', { cls: 'howto-section' }, [
        h('h3', { text: 'THE PLUNGER' }),
        h('p', {
          text: 'Hold launch to fill the plunger meter, then release. A full-power launch always reaches the top orbit. Release with the meter inside the gold window for a SKILL SHOT worth +15,000. Launching starts an 8-second ball save; if the ball drains it is returned to the plunger.',
        }),
      ]),
      h('section', { cls: 'howto-section' }, [h('h3', { text: 'THE THREE BANKS' })]),
    ]);
    // Append objective cards separately to keep textContent construction tidy.
    const objWrap = h('div', { cls: 'objective-list' });
    for (const [title, text] of objectives) {
      objWrap.appendChild(
        h('div', { cls: 'objective-item' }, [h('h4', { text: title }), h('p', { text })]),
      );
    }
    card.appendChild(objWrap);

    const scoring = h('section', { cls: 'howto-section' }, [
      h('h3', { text: 'SCORING & THE TABLE' }),
      h('ul', { cls: 'bullet-list' }, [
        h('li', {
          text: 'COMBO: land any scoring hit within 2.6 seconds of the last. Every 3 hits in the chain raises the multiplier by x1, up to x10. The combo drops when the timer empties.',
        }),
        h('li', {
          text: 'BONUS BANK: every scoring hit banks 1/10 of its base value. When a ball is lost, the bank is cashed out using the multiplier at that moment.',
        }),
        h('li', {
          text: 'BALL SAVE: 8 seconds after launch, 6 seconds after returning from the vault or starting multiball. A saved drain respawns the ball at the plunger.',
        }),
        h('li', {
          text: 'NUDGE & TILT: nudging shifts the ball but raises the tilt meter. Warnings begin at 2.0; at 3.0 the table tilts and the ball is lost. Tilt drains over time when left alone.',
        }),
        h('li', {
          text: 'HIDDEN CACHE: a secret alcove hides +25,000 points once per ball. Explore the side lanes.',
        }),
        h('li', {
          text: 'THE HOLLOW STAR: the boss roams the altar while its timer runs. Defeating it adds 50,000 base points, advances the cycle, awards an extra ball once, and makes bumpers, slings, rotors and the next boss stronger. The sigils reset after each encounter.',
        }),
        h('li', {
          text: 'END OF BALL: three balls per game. The final score is recorded in the local top-10 leaderboard.',
        }),
      ]),
    ]);
    card.appendChild(scoring);
    const actions = h('div', { cls: 'overlay-actions' }, [this.backButton()]);
    const back = actions.querySelector<HTMLButtonElement>('button');
    if (back) back.dataset['autofocus'] = '';
    card.appendChild(actions);
    this.showSub(card, 'overlay-page overlay-howto', 'howto');
  }

  // ------------------------------------------------------------------ pause

  showPause(hud: HudContext): void {
    this.pauseHud = hud;
    this.settingsMessage = null;
    this.clearSettingsTransient();
    this.gameOverSubmit = null;
    const card = h('div', { cls: 'overlay-card pause-card' }, [
      h('div', { cls: 'eyebrow', text: 'RITE SUSPENDED' }),
      h('h2', { cls: 'screen-title', text: 'PAUSED' }),
      h('div', { cls: 'stat-strip' }, [
        this.stat('SCORE', hud.hud.score.toLocaleString('en-US')),
        this.stat('CYCLE', String(hud.hud.cycle)),
        this.stat('BALLS LEFT', String(hud.hud.ballsLeft)),
      ]),
      h('div', { cls: 'menu-list' }, [
        (() => {
          const resume = primaryButton('RESUME RITE', () => this.actions.onResume(), 'btn-hero');
          resume.dataset['autofocus'] = '';
          return resume;
        })(),
        secondaryButton('RESTART RITE', () => this.actions.onRestart()),
        secondaryButton('SETTINGS', () => this.showSettings('pause')),
        secondaryButton('HOW TO PLAY', () => this.showHowTo('pause')),
        secondaryButton('MAIN MENU', () => this.actions.onMainMenu()),
      ]),
      h('p', {
        cls: 'menu-footnote',
        text: 'Your suspended run is saved automatically. Esc / B or START resumes.',
      }),
    ]);
    this.mount(card, 'overlay-pause', 'pause');
  }

  private stat(label: string, value: string): HTMLElement {
    return h('div', { cls: 'stat' }, [
      h('span', { cls: 'stat-label', text: label }),
      h('span', { cls: 'stat-value', text: value }),
    ]);
  }

  // --------------------------------------------------------------- game over

  showGameOver(summary: GameOverSummary): void {
    this.gameOver = summary;
    this.pauseHud = null;
    this.settingsMessage = null;
    this.clearSettingsTransient();
    this.gameOverSubmit = null;
    const card = h('div', { cls: 'overlay-card gameover-card' });
    card.appendChild(
      h('header', { cls: 'go-header' }, [
        h('div', { cls: 'eyebrow', text: 'THE FORGE FALLS SILENT' }),
        h('h2', { cls: 'screen-title go-title', text: 'GAME OVER' }),
        h('div', { cls: 'go-score-label', text: 'FINAL SCORE' }),
        h('div', { cls: 'go-score', text: summary.score.toLocaleString('en-US') }),
      ]),
    );
    card.appendChild(
      h('div', { cls: 'stat-strip' }, [
        this.stat('CYCLE REACHED', String(summary.cycle)),
        this.stat('BOSS DEFEATS', String(summary.bossDefeats)),
        this.stat('BEST COMBO', String(summary.bestCombo)),
      ]),
    );

    let initialsInput: HTMLInputElement | null = null;
    let carveBtn: HTMLButtonElement | null = null;
    let form: HTMLFormElement | null = null;
    if (summary.qualifies) {
      initialsInput = h('input', {
        cls: 'initials-input',
        attrs: {
          type: 'text',
          id: 'initials-input',
          name: 'initials',
          maxlength: MAX_NAME_LENGTH,
          autocomplete: 'off',
          autocapitalize: 'characters',
          spellcheck: 'false',
          placeholder: 'SEEKER',
          'aria-label': `Enter your name for the high score table, up to ${MAX_NAME_LENGTH} characters`,
        },
      });
      carveBtn = primaryButton('CARVE SCORE', () => undefined, 'btn-carve');
      carveBtn.type = 'submit';
      form = h('form', { cls: 'initials-form', attrs: { novalidate: true } }, [
        h('label', {
          cls: 'initials-label',
          text: 'CARVE YOUR NAME INTO THE HALL OF SEEKERS',
          attrs: { for: 'initials-input' },
        }),
        h('div', { cls: 'initials-row' }, [initialsInput, carveBtn]),
        h('div', {
          cls: 'initials-hint',
          text: 'Letters, numbers and symbols only \u00b7 max 12 characters \u00b7 blank becomes SEEKER',
        }),
      ]);
      initialsInput.dataset['autofocus'] = '';
      card.appendChild(form);
    } else {
      card.appendChild(
        h('p', {
          cls: 'go-note',
          text: 'Not a top-10 score this time. The Hollow Star remembers, and the forge rewards persistence.',
        }),
      );
    }
    this.gameOverForm = form;
    const saved = h('p', { cls: 'go-saved hidden', attrs: { 'aria-live': 'polite' } });
    this.gameOverSaved = saved;
    card.appendChild(saved);
    const tableHost = h('div', { cls: 'go-table' }, [this.scoreTable()]);
    this.gameOverTableHost = tableHost;
    card.appendChild(tableHost);
    const again = primaryButton('PLAY AGAIN', () => this.actions.onPlayAgain(), 'btn-hero');
    if (!summary.qualifies) again.dataset['autofocus'] = '';
    const menu = secondaryButton('MAIN MENU', () => this.actions.onMainMenu());
    card.appendChild(h('div', { cls: 'overlay-actions go-actions' }, [again, menu]));

    this.mount(card, 'overlay-gameover', 'gameover');

    if (summary.qualifies && form && initialsInput) {
      const inputEl = initialsInput;
      const submit = (): void => {
        if (!summary.qualifies) return;
        summary.qualifies = false;
        const name = sanitizeName(inputEl.value);
        const rank = this.scores.add(name, summary.score, summary.cycle);
        this.finishScoreEntry(name, rank);
      };
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        submit();
      });
      inputEl.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          submit();
        }
      });
      const btn = carveBtn;
      this.gameOverSubmit = (): void => {
        if (btn) btn.click();
      };
    }
  }

  private gameOverForm: HTMLFormElement | null = null;
  private gameOverSaved: HTMLElement | null = null;
  private gameOverTableHost: HTMLElement | null = null;

  private finishScoreEntry(name: string, rank: number): void {
    if (this.screen !== 'gameover' || !this.gameOver) return;
    this.gameOver.qualifies = false;
    this.gameOverSubmit = null;
    if (this.gameOverForm) this.gameOverForm.classList.add('hidden');
    if (this.gameOverTableHost) {
      clear(this.gameOverTableHost);
      this.gameOverTableHost.appendChild(this.scoreTable(rank));
    }
    if (this.gameOverSaved) {
      this.gameOverSaved.classList.remove('hidden');
      setText(
        this.gameOverSaved,
        rank > 0
          ? `SCORE CARVED \u2014 ${name} enters the hall at rank #${rank}.`
          : 'That score did not reach the top ten.',
      );
    }
    const again = this.screensEl.querySelector<HTMLButtonElement>('.go-actions .btn-primary');
    again?.focus({ preventScroll: true });
  }

  // --------------------------------------------------------------- settings

  showSettings(returnTo: 'menu' | 'pause'): void {
    this.subReturn = returnTo;
    this.settingsTab = 'audio';
    this.settingsMessage = null;
    this.captureInfo = null;
    this.renderSettings('settings');
  }

  private renderSettings(screen: ScreenName = 'settings', focusSelector?: string): void {
    this.controllerMonitor = null;
    this.captureBar = null;
    this.captureBarText = null;

    const settings = this.store.get();
    const card = h('div', { cls: 'overlay-card settings-card' });
    const titleRow = h('div', { cls: 'settings-head' }, [
      this.subHeader('TUNE THE RITE', 'SETTINGS'),
      (() => {
        const close = secondaryButton('DONE', () => this.goBack(), 'btn-done');
        close.dataset['sound'] = 'menuBack';
        return close;
      })(),
    ]);
    card.appendChild(titleRow);

    this.captureBar = h('div', { cls: 'capture-bar hidden', attrs: { 'aria-live': 'polite' } });
    this.captureBarText = h('span', { cls: 'capture-text', text: '' });
    const cancelCapture = secondaryButton(
      'CANCEL CAPTURE',
      () => this.cancelCapture(),
      'btn-small',
    );
    cancelCapture.dataset['sound'] = 'menuBack';
    append(
      this.captureBar,
      h('span', { cls: 'capture-dot', attrs: { 'aria-hidden': 'true' } }),
      this.captureBarText,
      cancelCapture,
    );
    card.appendChild(this.captureBar);

    if (this.settingsMessage) {
      const msg = this.settingsMessage;
      card.appendChild(
        h('div', {
          cls: `settings-message ${msg.tone === 'error' ? 'is-error' : 'is-info'}`,
          text: msg.text,
          attrs: { role: 'status' },
        }),
      );
    }

    const tabs = h('div', {
      cls: 'settings-tabs',
      attrs: { role: 'tablist', 'aria-label': 'Settings categories' },
    });
    const panel = h('div', {
      cls: 'settings-panel',
      attrs: { role: 'tabpanel', id: `settings-panel-${this.settingsTab}` },
    });
    for (const tab of SETTINGS_TABS) {
      const selected = tab.id === this.settingsTab;
      const btn = h(
        'button',
        {
          cls: `settings-tab${selected ? ' is-active' : ''}`,
          attrs: {
            type: 'button',
            role: 'tab',
            id: `settings-tab-${tab.id}`,
            'aria-selected': selected,
            'aria-controls': `settings-panel-${tab.id}`,
            tabindex: selected ? '0' : '-1',
          },
        },
        [
          h('span', { cls: 'tab-icon', text: tab.icon, attrs: { 'aria-hidden': 'true' } }),
          h('span', { text: tab.label }),
        ],
      );
      btn.addEventListener('click', () => this.setSettingsTab(tab.id));
      tabs.appendChild(btn);
    }
    panel.setAttribute('aria-labelledby', `settings-tab-${this.settingsTab}`);
    card.append(tabs, panel);

    switch (this.settingsTab) {
      case 'audio':
        this.buildAudioPanel(panel, settings);
        break;
      case 'video':
        this.buildVideoPanel(panel, settings);
        break;
      case 'access':
        this.buildAccessPanel(panel, settings);
        break;
      case 'keys':
        this.buildKeysPanel(panel, settings);
        break;
      case 'controller':
        this.buildControllerPanel(panel, settings);
        break;
    }

    card.appendChild(
      h('div', { cls: 'settings-foot' }, [
        h('span', {
          cls: 'settings-foot-note',
          text: 'Changes apply instantly and are saved in this browser.',
        }),
        (() => {
          const reset = secondaryButton(
            'RESTORE DEFAULTS',
            () => {
              this.store.reset();
              this.settingsMessage = { text: 'All settings restored to defaults.', tone: 'info' };
              this.renderSettings('settings');
            },
            'btn-small',
          );
          reset.dataset['sound'] = 'menuBack';
          return reset;
        })(),
      ]),
    );
    const preserveCapture = this.captureInfo !== null;
    this.mount(card, 'overlay-settings', screen, preserveCapture);
    if (preserveCapture) this.showCaptureBar(this.capturePromptText());
    if (focusSelector) {
      const target = this.screensEl.querySelector<HTMLElement>(focusSelector);
      target?.focus({ preventScroll: true });
    } else if (preserveCapture) {
      this.screensEl
        .querySelector<HTMLElement>('.bind-key.is-capturing')
        ?.focus({ preventScroll: true });
    } else {
      const tab = this.screensEl.querySelector<HTMLElement>('.settings-tab.is-active');
      tab?.focus({ preventScroll: true });
    }
  }

  private capturePromptText(): string {
    const info = this.captureInfo;
    if (!info) return '';
    if (info.kind === 'key' && info.action) {
      return `Listening for a key to bind to ${ACTION_LABELS[info.action]}\u2026 Press ESC to cancel.`;
    }
    if (info.kind === 'controller' && info.bindingKey) {
      return `Listening for a controller button to bind to ${CONTROLLER_LABELS[info.bindingKey]}\u2026 Press B to cancel.`;
    }
    return '';
  }

  private setSettingsTab(tab: SettingsTab): void {
    if (tab === this.settingsTab) return;
    this.input.cancelCapture();
    this.captureInfo = null;
    this.settingsTab = tab;
    this.settingsMessage = null;
    this.renderSettings('settings', `#settings-tab-${tab}`);
  }

  private sliderRow(
    id: string,
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    format: (value: number) => string,
    onInput: (value: number) => void,
  ): { row: HTMLElement; valueEl: HTMLElement; input: HTMLInputElement } {
    const input = h('input', {
      cls: 'slider',
      attrs: {
        type: 'range',
        id,
        min: String(min),
        max: String(max),
        step: String(step),
        value: String(value),
        'aria-label': label,
      },
    });
    const valueEl = h('output', { cls: 'slider-value', text: format(value), attrs: { for: id } });
    input.addEventListener('input', () => {
      const next = Number(input.value);
      valueEl.textContent = format(next);
      onInput(next);
    });
    const row = h('div', { cls: 'setting-row slider-row' }, [
      h('label', { cls: 'setting-label', text: label, attrs: { for: id } }),
      h('div', { cls: 'slider-wrap' }, [input, valueEl]),
    ]);
    return { row, valueEl, input };
  }

  private toggleRow(
    id: string,
    label: string,
    note: string,
    checked: boolean,
    onChange: (value: boolean) => void,
  ): HTMLElement {
    const input = h('input', {
      cls: 'checkbox',
      attrs: { type: 'checkbox', id, ...(checked ? { checked: true } : {}) },
    });
    input.addEventListener('change', () => onChange(input.checked));
    return h('div', { cls: 'setting-row toggle-row' }, [
      h('div', { cls: 'setting-copy' }, [
        h('label', { cls: 'setting-label', text: label, attrs: { for: id } }),
        h('span', { cls: 'setting-note', text: note }),
      ]),
      input,
    ]);
  }

  private buildAudioPanel(panel: HTMLElement, settings: Settings): void {
    panel.append(
      this.sliderRow(
        'set-master',
        'Master volume',
        settings.audio.master,
        0,
        1,
        0.01,
        (v) => `${Math.round(v * 100)}%`,
        (v) => {
          this.store.update((s) => {
            s.audio.master = v;
          });
        },
      ).row,
      this.sliderRow(
        'set-music',
        'Music volume',
        settings.audio.music,
        0,
        1,
        0.01,
        (v) => `${Math.round(v * 100)}%`,
        (v) => {
          this.store.update((s) => {
            s.audio.music = v;
          });
        },
      ).row,
      this.sliderRow(
        'set-sfx',
        'Effects volume',
        settings.audio.sfx,
        0,
        1,
        0.01,
        (v) => `${Math.round(v * 100)}%`,
        (v) => {
          this.store.update((s) => {
            s.audio.sfx = v;
          });
        },
      ).row,
      this.toggleRow(
        'set-mute',
        'Mute all sound',
        'Silences music and effects. You can also press M at any time.',
        settings.audio.muted,
        (v) => {
          this.store.update((s) => {
            s.audio.muted = v;
          });
        },
      ),
      h('p', {
        cls: 'panel-note',
        text: 'All music and effects are synthesised live by the Web Audio API \u2014 no audio files are loaded. Audio starts after your first click, tap or key press (browsers block autoplay).',
      }),
    );
  }

  private buildVideoPanel(panel: HTMLElement, settings: Settings): void {
    const group = h('div', {
      cls: 'segmented',
      attrs: { role: 'group', 'aria-label': 'Graphics quality' },
    });
    const options: { value: GraphicsQuality; label: string; note: string }[] = [
      { value: 'low', label: 'LOW', note: 'Fastest \u00b7 1x resolution, no glow' },
      { value: 'medium', label: 'MEDIUM', note: 'Balanced \u00b7 up to 1.5x resolution' },
      { value: 'high', label: 'HIGH', note: 'Sharpest \u00b7 up to 2x resolution, full glow' },
    ];
    for (const opt of options) {
      const btn = h('button', {
        cls: `segment${settings.graphics.quality === opt.value ? ' is-active' : ''}`,
        text: opt.label,
        attrs: {
          type: 'button',
          'aria-pressed': settings.graphics.quality === opt.value,
          title: opt.note,
        },
      });
      btn.addEventListener('click', () => {
        this.store.update((s) => {
          s.graphics.quality = opt.value;
        });
        this.renderSettings('settings', '.segmented .segment.is-active');
      });
      group.appendChild(btn);
    }
    panel.append(
      h('div', { cls: 'setting-row' }, [
        h('div', { cls: 'setting-copy' }, [
          h('span', { cls: 'setting-label', text: 'Graphics quality' }),
          h('span', {
            cls: 'setting-note',
            text: options.find((o) => o.value === settings.graphics.quality)?.note ?? '',
          }),
        ]),
        group,
      ]),
      this.toggleRow(
        'set-fullscreen',
        'Fullscreen',
        'Fill the display with the cabinet. Press F or use the top-bar button to toggle.',
        settings.graphics.fullscreen,
        (v) => {
          this.actions.setFullscreen(v);
        },
      ),
      h('p', {
        cls: 'panel-note',
        text: 'The table is drawn procedurally on Canvas 2D at a 3:5 aspect ratio and scales to fit your window. Static table art is cached offscreen for smooth play.',
      }),
    );
  }

  private buildAccessPanel(panel: HTMLElement, settings: Settings): void {
    const a = settings.accessibility;
    panel.append(
      this.toggleRow(
        'set-reduced-motion',
        'Reduced motion',
        'Calms camera shake, particles and flash intensity. CSS overlay animations also honour the OS reduce-motion preference.',
        a.reducedMotion,
        (v) => {
          this.store.update((s) => {
            s.accessibility.reducedMotion = v;
          });
          this.applySettingsUi(this.store.get());
        },
      ),
      this.toggleRow(
        'set-high-contrast',
        'High contrast',
        'Brightens outlines, balls and dashed guide markers for low-light or low-vision play.',
        a.highContrast,
        (v) => {
          this.store.update((s) => {
            s.accessibility.highContrast = v;
          });
          this.applySettingsUi(this.store.get());
        },
      ),
      this.toggleRow(
        'set-colorblind',
        'Color-blind patterns',
        'Adds distinct shapes and pattern marks to each bank target, plus flipper-side markers.',
        a.colorBlindPatterns,
        (v) => {
          this.store.update((s) => {
            s.accessibility.colorBlindPatterns = v;
          });
          this.applySettingsUi(this.store.get());
        },
      ),
      this.toggleRow(
        'set-reduced-flashing',
        'Reduce flashing',
        'Mutes neon glow, dims full-screen flashes and removes ball trails.',
        a.reducedFlashing,
        (v) => {
          this.store.update((s) => {
            s.accessibility.reducedFlashing = v;
          });
          this.applySettingsUi(this.store.get());
        },
      ),
      h('p', {
        cls: 'panel-note',
        text: 'Accessibility also includes full keyboard and controller operation, semantic buttons with visible focus, live status labels in the HUD, and no reliance on color alone for objectives.',
      }),
    );
  }

  private buildKeysPanel(panel: HTMLElement, settings: Settings): void {
    panel.appendChild(
      h('p', {
        cls: 'panel-note panel-note-top',
        text: 'Activate a binding, then press the new key. Binding a key already in use swaps the old binding to the other action when possible. Escape / B cancels capture.',
      }),
    );
    const list = h('div', { cls: 'bind-list' });
    for (const action of GAME_ACTIONS) {
      const codes = settings.keyboard[action];
      const row = h('div', { cls: 'bind-row' }, [
        h('span', { cls: 'bind-action', text: ACTION_LABELS[action] }),
      ]);
      const keys = h('div', { cls: 'bind-keys' });
      codes.forEach((code, slot) => {
        const capturing =
          this.captureInfo?.kind === 'key' &&
          this.captureInfo.action === action &&
          this.captureInfo.slot === slot;
        const btn = h('button', {
          cls: `bind-key${capturing ? ' is-capturing' : ''}`,
          text: capturing ? 'PRESS A KEY\u2026' : formatKeyCode(code),
          attrs: {
            type: 'button',
            'aria-label': `${ACTION_LABELS[action]}: ${capturing ? 'listening for a key' : `rebind, currently ${formatKeyCode(code)}`}`,
          },
        });
        btn.addEventListener('click', () => this.beginKeyCapture(action, slot));
        keys.appendChild(btn);
      });
      if (codes.length < 4) {
        const add = h('button', {
          cls: 'bind-key bind-add',
          text: '+ ADD',
          attrs: { type: 'button', 'aria-label': `Add another key for ${ACTION_LABELS[action]}` },
        });
        add.addEventListener('click', () => this.beginKeyCapture(action, codes.length));
        keys.appendChild(add);
      }
      row.appendChild(keys);
      list.appendChild(row);
    }
    panel.append(
      list,
      h('div', { cls: 'panel-actions' }, [
        (() => {
          const btn = secondaryButton(
            'RESET KEYBOARD DEFAULTS',
            () => {
              this.store.update((s) => {
                s.keyboard = {
                  leftFlipper: ['ArrowLeft', 'KeyA'],
                  rightFlipper: ['ArrowRight', 'KeyD'],
                  launch: ['Space'],
                  nudgeLeft: ['KeyZ'],
                  nudgeRight: ['KeyX'],
                  nudgeForward: ['ArrowDown'],
                  pause: ['KeyP', 'Escape'],
                };
              });
              this.settingsMessage = {
                text: 'Keyboard bindings restored to defaults.',
                tone: 'info',
              };
              this.renderSettings('settings', '.panel-actions .btn');
            },
            'btn-small',
          );
          return btn;
        })(),
      ]),
    );
  }

  private buildControllerPanel(panel: HTMLElement, settings: Settings): void {
    panel.appendChild(
      h('p', {
        cls: 'panel-note panel-note-top',
        text: 'Uses the W3C Standard Gamepad layout. Activate a binding, then press a controller button. The left stick nudges the table and cannot be rebound here.',
      }),
    );
    const list = h('div', { cls: 'bind-list bind-list-pad' });
    for (const key of CONTROLLER_ACTIONS) {
      const index = settings.controller[key];
      const capturing =
        this.captureInfo?.kind === 'controller' && this.captureInfo.bindingKey === key;
      const btn = h('button', {
        cls: `bind-key${capturing ? ' is-capturing' : ''}`,
        text: capturing ? 'PRESS A BUTTON\u2026' : formatControllerButton(index),
        attrs: {
          type: 'button',
          'aria-label': `${CONTROLLER_LABELS[key]}: ${capturing ? 'listening for a controller button' : `rebind, currently button ${formatControllerButton(index)}`}`,
        },
      });
      btn.addEventListener('click', () => this.beginControllerCapture(key));
      list.appendChild(
        h('div', { cls: 'bind-row' }, [
          h('span', { cls: 'bind-action', text: CONTROLLER_LABELS[key] }),
          h('div', { cls: 'bind-keys' }, [btn]),
        ]),
      );
    }
    panel.appendChild(list);

    const threshold = triggerThreshold(settings.controllerTriggerSensitivity);
    const sensRow = this.sliderRow(
      'set-sensitivity',
      'Trigger sensitivity',
      settings.controllerTriggerSensitivity,
      0,
      1,
      0.01,
      (v) => `${Math.round(triggerThreshold(v) * 100)}% pull`,
      (v) => {
        this.store.update((s) => {
          s.controllerTriggerSensitivity = v;
        });
        const t = triggerThreshold(v);
        setText(sensRow.valueEl, `${Math.round(t * 100)}% pull`);
        if (this.controllerMonitor) {
          setText(
            this.controllerMonitor.threshold,
            `Current pull threshold: ${Math.round(t * 100)}% (${t.toFixed(2)})`,
          );
        }
      },
    );
    const deadRow = this.sliderRow(
      'set-deadzone',
      'Stick deadzone',
      settings.controllerDeadzone,
      0.05,
      0.6,
      0.01,
      (v) => `${Math.round(v * 100)}%`,
      (v) => {
        this.store.update((s) => {
          s.controllerDeadzone = v;
        });
      },
    );
    panel.append(
      h('div', { cls: 'pad-tuning' }, [sensRow.row, deadRow.row]),
      h('p', {
        cls: 'panel-note',
        text: 'Lower sensitivity means a longer trigger pull is needed to flip; the trigger still gives analog charge feedback. Deadzone filters small stick drift before nudging.',
      }),
    );

    // Live controller test monitor.
    const meter = (
      id: string,
      label: string,
    ): { row: HTMLElement; fill: HTMLElement; text: HTMLElement } => {
      const fill = h('div', { cls: `meter-fill pad-fill pad-fill-${id}` });
      const text = h('span', { cls: 'pad-meter-text', text: '0%' });
      return {
        row: h('div', { cls: 'pad-meter' }, [
          h('span', { cls: 'pad-meter-label', text: label }),
          h('div', { cls: 'meter' }, [fill]),
          text,
        ]),
        fill,
        text,
      };
    };
    const name = h('div', { cls: 'pad-name', text: 'Listening for a controller\u2026' });
    const thresholdEl = h('div', {
      cls: 'pad-threshold',
      text: `Current pull threshold: ${Math.round(threshold * 100)}% (${threshold.toFixed(2)})`,
    });
    const lt = meter('lt', 'LT');
    const rt = meter('rt', 'RT');
    const lx = meter('lx', 'STICK X');
    const ly = meter('ly', 'STICK Y');
    panel.appendChild(
      h('section', { cls: 'pad-monitor', attrs: { 'aria-label': 'Controller test' } }, [
        h('div', { cls: 'hud-label', text: 'CONTROLLER TEST' }),
        name,
        thresholdEl,
        h('div', { cls: 'pad-meters' }, [lt.row, rt.row, lx.row, ly.row]),
        h('p', {
          cls: 'panel-note',
          text: 'Connect a controller and press any button to wake it. Trigger bars show post-threshold flip pressure; stick bars show the left stick deflection used for nudging. A confirms and B goes back in menus; START opens the pause menu. Avoid binding the same button twice \u2014 conflicts are rejected.',
        }),
      ]),
    );
    this.controllerMonitor = {
      name,
      threshold: thresholdEl,
      ltFill: lt.fill,
      rtFill: rt.fill,
      lxFill: lx.fill,
      lyFill: ly.fill,
      ltText: lt.text,
      rtText: rt.text,
      lxText: lx.text,
      lyText: ly.text,
    };
  }

  private showCaptureBar(text: string): void {
    if (!this.captureBar || !this.captureBarText) return;
    this.captureBarText.textContent = text;
    this.captureBar.classList.remove('hidden');
  }

  private beginKeyCapture(action: GameAction, slot: number): void {
    this.settingsMessage = null;
    this.captureInfo = { kind: 'key', action, slot };
    this.renderSettings('settings');
    this.input.captureNext((binding) => this.onCaptured(binding));
  }

  private beginControllerCapture(key: keyof ControllerBindings): void {
    this.settingsMessage = null;
    this.captureInfo = { kind: 'controller', bindingKey: key };
    this.renderSettings('settings');
    this.input.captureNext((binding) => this.onCaptured(binding));
  }

  private cancelCapture(): void {
    this.input.cancelCapture();
    this.captureInfo = null;
    this.settingsMessage = { text: 'Binding capture cancelled.', tone: 'info' };
    this.renderSettings('settings');
  }

  private onCaptured(binding: CapturedBinding): void {
    const info = this.captureInfo;
    this.captureInfo = null;
    if (!info || this.screen !== 'settings') return;
    // Escape (keyboard) and B (controller) cancel capture rather than becoming bindings.
    if (
      (info.kind === 'key' && binding.type === 'key' && binding.code === 'Escape') ||
      (binding.type === 'button' && binding.index === 1)
    ) {
      this.settingsMessage = { text: 'Binding capture cancelled.', tone: 'info' };
      this.renderSettings('settings');
      return;
    }
    if (info.kind === 'key' && binding.type === 'key') {
      this.applyKeyBinding(info.action!, info.slot!, binding.code);
    } else if (info.kind === 'controller' && binding.type === 'button') {
      this.applyControllerBinding(info.bindingKey!, binding.index);
    } else {
      this.settingsMessage = { text: 'Wrong input type \u2014 try again.', tone: 'error' };
      this.renderSettings('settings');
    }
  }

  private applyKeyBinding(action: GameAction, slot: number, code: string): void {
    const current = this.store.get().keyboard[action];
    const old = slot < current.length ? (current[slot] ?? null) : null;
    if (old === code) {
      this.settingsMessage = {
        text: `${formatKeyCode(code)} already controls ${ACTION_LABELS[action]}.`,
        tone: 'info',
      };
      this.renderSettings('settings');
      return;
    }
    // Check conflicts before mutating.
    for (const other of GAME_ACTIONS) {
      if (other === action) continue;
      const list = this.store.get().keyboard[other];
      if (list.includes(code) && old === null && list.length <= 1) {
        this.settingsMessage = {
          text: `${formatKeyCode(code)} already controls ${ACTION_LABELS[other]}. Add it there first only if you want to move it.`,
          tone: 'error',
        };
        this.renderSettings('settings');
        return;
      }
    }
    this.store.update((draft) => {
      for (const other of GAME_ACTIONS) {
        if (other === action) continue;
        const list = [...draft.keyboard[other]];
        const idx = list.indexOf(code);
        if (idx < 0) continue;
        if (old !== null && !list.includes(old)) list[idx] = old;
        else list.splice(idx, 1);
        if (list.length === 0) list.push(code);
        draft.keyboard[other] = list;
      }
      const target = [...draft.keyboard[action]];
      if (slot < target.length) target[slot] = code;
      else target.push(code);
      draft.keyboard[action] = target.filter((c, i) => i === slot || c !== code).slice(0, 4);
    });
    this.settingsMessage = {
      text: `Bound ${ACTION_LABELS[action]} to ${formatKeyCode(code)}.`,
      tone: 'info',
    };
    this.renderSettings('settings');
  }

  private applyControllerBinding(key: keyof ControllerBindings, index: number): void {
    const settings = this.store.get();
    if (settings.controller[key] === index) {
      this.settingsMessage = {
        text: `${CONTROLLER_LABELS[key]} is already ${formatControllerButton(index)}.`,
        tone: 'info',
      };
      this.renderSettings('settings');
      return;
    }
    const conflict = CONTROLLER_ACTIONS.find(
      (other) => other !== key && settings.controller[other] === index,
    );
    if (conflict) {
      this.settingsMessage = {
        text: `${formatControllerButton(index)} already controls ${CONTROLLER_LABELS[conflict]}. Pick a different button.`,
        tone: 'error',
      };
      this.renderSettings('settings');
      return;
    }
    this.store.update((draft) => {
      draft.controller[key] = index;
    });
    this.settingsMessage = {
      text: `Bound ${CONTROLLER_LABELS[key]} to ${formatControllerButton(index)}.`,
      tone: 'info',
    };
    this.renderSettings('settings');
  }

  // --------------------------------------------------------------- back nav

  private goBack(): void {
    if (this.screen === 'settings' && this.captureInfo) {
      this.cancelCapture();
      return;
    }
    if (
      this.screen === 'settings' ||
      this.screen === 'howto' ||
      this.screen === 'scores' ||
      this.screen === 'about'
    ) {
      this.input.cancelCapture();
      this.captureInfo = null;
      if (this.subReturn === 'pause' && this.pauseHud) {
        this.showPause(this.pauseHud);
      } else {
        this.showMenu(this.savedRun);
      }
      return;
    }
    if (this.screen === 'pause') {
      this.actions.onResume();
    }
  }

  // ------------------------------------------------------ UI event handling

  /** Called once per frame with UI actions drained from InputManager. */
  handleUiEvents(events: readonly UiAction[], snapshot: InputSnapshot): void {
    if (!this.isOverlayOpen) return;
    for (const event of events) {
      if (this.captureInfo) {
        if (event === 'back' || event === 'pause') this.cancelCapture();
        continue;
      }
      if (event === 'back') {
        if (this.screen === 'menu' || this.screen === 'gameover') continue;
        if (this.screen === 'pause') {
          this.actions.onResume();
          continue;
        }
        this.actions.playUiSound('menuBack');
        this.goBack();
        continue;
      }
      if (event === 'pause') {
        if (this.screen === 'pause') {
          this.actions.onResume();
        } else if (
          this.screen === 'settings' ||
          this.screen === 'howto' ||
          this.screen === 'scores' ||
          this.screen === 'about'
        ) {
          this.actions.playUiSound('menuBack');
          this.goBack();
        }
        continue;
      }
      if (event === 'up' || event === 'down' || event === 'left' || event === 'right') {
        this.moveFocus(event, snapshot);
        continue;
      }
      if (event === 'confirm') {
        this.confirmFocused(snapshot);
      }
    }
  }

  private moveFocus(direction: 'up' | 'down' | 'left' | 'right', snapshot: InputSnapshot): void {
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!active || !this.screensEl.contains(active)) {
      this.focusInitial();
      return;
    }
    // Gamepad left/right adjusts a focused range slider.
    if (
      active instanceof HTMLInputElement &&
      active.type === 'range' &&
      (direction === 'left' || direction === 'right')
    ) {
      const min = Number(active.min || 0);
      const max = Number(active.max || 100);
      const step = Number(active.step || 1) * (direction === 'right' ? 1 : -1);
      const next = Math.max(min, Math.min(max, Number(active.value) + step));
      if (next !== Number(active.value)) {
        active.value = String(next);
        active.dispatchEvent(new Event('input', { bubbles: true }));
        this.actions.playUiSound('menuMove');
      }
      return;
    }
    if (active.getAttribute('role') === 'tab' && (direction === 'left' || direction === 'right')) {
      const idx = SETTINGS_TABS.findIndex((t) => `settings-tab-${t.id}` === active.id);
      if (idx >= 0) {
        const next =
          (idx + (direction === 'right' ? 1 : -1) + SETTINGS_TABS.length) % SETTINGS_TABS.length;
        this.actions.playUiSound('menuMove');
        this.setSettingsTab(SETTINGS_TABS[next]!.id);
      }
      return;
    }
    const items = this.focusables();
    if (items.length === 0) return;
    const index = items.indexOf(active);
    let nextIndex: number;
    if (index < 0) nextIndex = 0;
    else if (direction === 'down' || direction === 'right') nextIndex = (index + 1) % items.length;
    else nextIndex = (index - 1 + items.length) % items.length;
    items[nextIndex]?.focus({ preventScroll: true });
    items[nextIndex]?.scrollIntoView({ block: 'nearest' });
    this.actions.playUiSound('menuMove');
    void snapshot;
  }

  private confirmFocused(snapshot: InputSnapshot): void {
    void snapshot;
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || !this.screensEl.contains(active)) {
      this.focusInitial();
      return;
    }
    if (active instanceof HTMLInputElement) {
      if (active.type === 'text' || active.type === 'number') {
        if (this.screen === 'gameover' && active.id === 'initials-input') {
          const form = active.closest('form');
          if (form) {
            if (typeof form.requestSubmit === 'function') form.requestSubmit();
            else form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          } else {
            this.gameOverSubmit?.();
          }
        }
        return;
      }
      if (active.type === 'checkbox' || active.type === 'radio') {
        active.click();
      }
      return;
    }
    if (active instanceof HTMLButtonElement) {
      active.click();
    }
  }

  /** Updates the live controller test monitor when its panel is visible. */
  updateControllerMonitor(input: InputManager, snapshot: InputSnapshot): void {
    const m = this.controllerMonitor;
    if (!m || this.screen !== 'settings' || this.settingsTab !== 'controller') return;
    const name = input.activeControllerName;
    setText(
      m.name,
      name ? `Connected: ${name}` : 'No controller detected \u2014 connect one and press a button.',
    );
    const triggers = input.triggerValues;
    const lt = clamp01(triggers.leftFlipper);
    const rt = clamp01(triggers.rightFlipper);
    setWidth(m.ltFill, lt);
    setWidth(m.rtFill, rt);
    setText(m.ltText, `${Math.round(lt * 100)}%`);
    setText(m.rtText, `${Math.round(rt * 100)}%`);
    const lx = clamp01(Math.abs(snapshot.nudgeX));
    const ly = clamp01(Math.abs(snapshot.nudgeY));
    setWidth(m.lxFill, lx);
    setWidth(m.lyFill, ly);
    setText(m.lxText, `${snapshot.nudgeX >= 0 ? '+' : '-'}${Math.round(lx * 100)}%`);
    setText(m.lyText, `${snapshot.nudgeY >= 0 ? '+' : '-'}${Math.round(ly * 100)}%`);
  }

  /** Exposed for App's global M shortcut. */
  isEditableFocused(): boolean {
    return isEditableElement(document.activeElement);
  }

  /** Exposed for tests/debug. */
  get currentOverlay(): HTMLElement | null {
    return this.screensEl.querySelector('.overlay');
  }
}
