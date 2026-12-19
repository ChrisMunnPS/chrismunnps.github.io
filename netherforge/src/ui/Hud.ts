import { padScore } from '../core/math';
import type { HudSnapshot } from '../game/GameSession';
import { ARROW, EM_DASH, MULTIPLY, h, setText, setWidth } from './dom';

export interface HudContext {
  hud: HudSnapshot;
  highScore: number;
  launchCharge: number;
  controllerName: string | null;
  muted: boolean;
}

type PipTone = 'cinder' | 'seals' | 'sigils';

function makePips(tone: PipTone): { root: HTMLElement; pips: HTMLElement[] } {
  const root = h('span', { cls: `pips pips-${tone}`, attrs: { 'aria-hidden': 'true' } });
  const pips: HTMLElement[] = [];
  for (let i = 0; i < 3; i += 1) {
    const pip = h('span', { cls: 'pip' });
    pips.push(pip);
    root.appendChild(pip);
  }
  return { root, pips };
}

function setPips(pips: HTMLElement[], values: readonly boolean[], extraClass = ''): void {
  pips.forEach((pip, i) => {
    pip.className = `pip${values[i] ? ' on' : ''}${extraClass ? ` ${extraClass}` : ''}`;
  });
}

function ballIcons(): { root: HTMLElement; dots: HTMLElement[]; more: HTMLElement } {
  const root = h('span', { cls: 'ball-icons', attrs: { 'aria-hidden': 'true' } });
  const dots: HTMLElement[] = [];
  for (let i = 0; i < 5; i += 1) {
    const dot = h('span', { cls: 'ball-dot' });
    dots.push(dot);
    root.appendChild(dot);
  }
  const more = h('span', { cls: 'ball-more', text: '' });
  root.appendChild(more);
  return { root, dots, more };
}

function updateBallIcons(dots: HTMLElement[], more: HTMLElement, ballsLeft: number): void {
  const visible = Math.min(5, ballsLeft);
  dots.forEach((dot, i) => {
    dot.className = `ball-dot${i < visible ? ' on' : ''}`;
  });
  setText(more, ballsLeft > 5 ? `+${ballsLeft - 5}` : '');
}

function statusText(hud: HudSnapshot): string {
  if (hud.tilted) return 'TILTED';
  if (hud.tiltFraction >= 0.66) return 'WARNING';
  if (hud.tiltFraction > 0.08) return 'SHAKY';
  return 'STEADY';
}

function cacheText(hud: HudSnapshot): string {
  return hud.cacheFound ? 'CLAIMED' : 'HIDDEN';
}

// ---------------------------------------------------------------------------
// Left rail: score, balls, multiplier, bank, live status
// ---------------------------------------------------------------------------

export class LeftHud {
  readonly root: HTMLElement;
  private readonly score = h('div', { cls: 'hud-score', text: '0' });
  private readonly high = h('span', { cls: 'hud-high', text: '0' });
  private readonly balls = ballIcons();
  private readonly ballsText = h('span', { cls: 'hud-ball-count', text: '3 BALLS' });
  private readonly cycle = h('span', { cls: 'hud-cycle', text: 'CYCLE 1' });
  private readonly mult = h('span', { cls: 'mult-value', text: `${MULTIPLY}1` });
  private readonly comboFill = h('div', { cls: 'meter-fill combo-fill' });
  private readonly comboHint = h('div', {
    cls: 'hud-note',
    text: 'Hit targets to build the chain',
  });
  private readonly bank = h('span', { cls: 'bank-value', text: '0' });
  private readonly save = h('span', { cls: 'chip', text: `${EM_DASH}` });
  private readonly multiball = h('span', { cls: 'chip', text: 'SINGLE BALL' });
  private readonly tiltFill = h('div', { cls: 'meter-fill tilt-fill' });
  private readonly tiltState = h('span', { cls: 'chip', text: 'STEADY' });
  private readonly cache = h('span', { cls: 'chip', text: 'HIDDEN' });
  private readonly cacheWrap = h('div', { cls: 'hud-mini-row' });
  private readonly creature = h('span', { cls: 'chip chip-muted', text: 'IN 3s' });
  private readonly creatureWrap = h('div', { cls: 'hud-mini-row' }, [
    h('span', { cls: 'chip chip-muted', text: 'IMPS' }),
    this.creature,
  ]);

  constructor() {
    this.root = h('div', { cls: 'hud hud-left' });
    this.root.append(
      h('section', { cls: 'hud-card score-card', attrs: { 'aria-label': 'Score' } }, [
        h('div', { cls: 'hud-label', text: 'SCORE' }),
        this.score,
        h('div', { cls: 'hud-sub-row' }, [h('span', { text: 'HIGH SCORE' }), this.high]),
      ]),
      h('section', { cls: 'hud-card', attrs: { 'aria-label': 'Balls and cycle' } }, [
        h('div', { cls: 'hud-label', text: 'BALLS IN RESERVE' }),
        h('div', { cls: 'hud-ball-row' }, [this.balls.root, this.ballsText]),
        h('div', { cls: 'hud-sub-row' }, [
          this.cycle,
          h('span', { cls: 'hud-dim', text: 'THE HOLLOW STAR' }),
        ]),
      ]),
      h('section', { cls: 'hud-card', attrs: { 'aria-label': 'Multiplier and combo' } }, [
        h('div', { cls: 'hud-label-row' }, [
          h('span', { cls: 'hud-label', text: 'MULTIPLIER' }),
          this.mult,
        ]),
        h('div', { cls: 'meter combo-meter' }, [this.comboFill]),
        this.comboHint,
      ]),
      h('section', { cls: 'hud-card', attrs: { 'aria-label': 'Bonus bank' } }, [
        h('div', { cls: 'hud-label-row' }, [
          h('span', { cls: 'hud-label', text: 'BONUS BANK' }),
          this.bank,
        ]),
        h('div', { cls: 'hud-note', text: 'Banked at end of ball with the current multiplier' }),
      ]),
      h('section', { cls: 'hud-card status-card', attrs: { 'aria-label': 'Live status' } }, [
        this.save,
        this.multiball,
        this.cacheWrap,
        this.creatureWrap,
        h('div', { cls: 'hud-label-row tilt-label' }, [
          h('span', { cls: 'hud-label', text: 'TILT' }),
          this.tiltState,
        ]),
        h('div', { cls: 'meter tilt-meter' }, [this.tiltFill]),
      ]),
    );
    this.cacheWrap.append(h('span', { cls: 'chip chip-muted', text: 'CACHE' }), this.cache);
  }

  update(ctx: HudContext): void {
    const hud = ctx.hud;
    setText(this.score, padScore(hud.score));
    setText(this.high, padScore(ctx.highScore));
    updateBallIcons(this.balls.dots, this.balls.more, hud.ballsLeft);
    setText(this.ballsText, `${hud.ballsLeft} ${hud.ballsLeft === 1 ? 'BALL' : 'BALLS'}`);
    setText(this.cycle, `CYCLE ${hud.cycle}`);
    setText(this.mult, `${MULTIPLY}${hud.multiplier}`);
    this.mult.className = `mult-value${hud.multiplier > 1 ? ' hot' : ''}`;
    setWidth(this.comboFill, hud.comboTimerFraction);
    setText(
      this.comboHint,
      hud.nextMultiplierIn > 0
        ? `${hud.nextMultiplierIn} more hit${hud.nextMultiplierIn === 1 ? '' : 's'} ${ARROW} ${MULTIPLY}${hud.multiplier + 1}`
        : 'Maximum multiplier — keep the chain alive',
    );
    setText(this.bank, padScore(hud.bonusBank));
    const saveText = hud.ballSaveSeconds > 0 ? `BALL SAVE ${hud.ballSaveSeconds}s` : 'NO BALL SAVE';
    setText(this.save, saveText);
    this.save.className = `chip ${hud.ballSaveSeconds > 0 ? 'chip-cyan' : 'chip-muted'}`;
    setText(
      this.multiball,
      hud.isMultiball ? `MULTIBALL ${MULTIPLY}${hud.ballCount}` : 'SINGLE BALL',
    );
    this.multiball.className = `chip ${hud.isMultiball ? 'chip-gold' : 'chip-muted'}`;
    setText(this.cache, cacheText(hud));
    this.cache.className = `chip ${hud.cacheFound ? 'chip-gold' : 'chip-muted'}`;
    const impsActive = hud.creatureCount > 0 && hud.mode === 'main' && hud.status === 'playing';
    setText(
      this.creature,
      impsActive
        ? `${hud.creatureCount} LOOSE`
        : hud.mode === 'main' && hud.status === 'playing'
          ? `IN ${Math.max(1, Math.ceil(hud.nextCreatureIn))}s`
          : 'DORMANT',
    );
    this.creature.className = `chip ${impsActive ? 'chip-violet' : 'chip-muted'}`;
    setText(this.tiltState, statusText(hud));
    this.tiltState.className = `chip ${
      hud.tilted || hud.tiltFraction >= 0.66 ? 'chip-danger' : 'chip-muted'
    }`;
    setWidth(this.tiltFill, hud.tiltFraction);
    this.tiltFill.className = `meter-fill tilt-fill${
      hud.tilted || hud.tiltFraction >= 0.66 ? ' danger' : ''
    }`;
  }
}

// ---------------------------------------------------------------------------
// Right rail: objectives, boss, bonus stage
// ---------------------------------------------------------------------------

export class RightHud {
  readonly root: HTMLElement;
  private readonly cinder = makePips('cinder');
  private readonly seals = makePips('seals');
  private readonly sigils = makePips('sigils');
  private readonly cinderStatus = h('span', { cls: 'bank-status', text: '0 / 3 charges' });
  private readonly sealsStatus = h('span', { cls: 'bank-status', text: 'Opens the Null Vault' });
  private readonly sigilsStatus = h('span', {
    cls: 'bank-status',
    text: 'Summons the Hollow Star',
  });
  private readonly bossCard = h('section', {
    cls: 'hud-card boss-card hidden',
    attrs: { 'aria-label': 'Boss encounter' },
  });
  private readonly bossHp = h('span', { cls: 'boss-hp', text: '' });
  private readonly bossTime = h('span', { cls: 'boss-time', text: '' });
  private readonly bossFill = h('div', { cls: 'meter-fill boss-fill' });
  private readonly bossWarn = h('div', { cls: 'hud-note', text: '' });
  private readonly bossName = h('div', { cls: 'boss-name', text: 'THE HOLLOW STAR' });
  private readonly bonusCard = h('section', {
    cls: 'hud-card bonus-card hidden',
    attrs: { 'aria-label': 'Bonus stage' },
  });
  private readonly bonusTime = h('span', { cls: 'bonus-time', text: '22.0' });
  private readonly bonusEarned = h('span', { cls: 'bonus-earned', text: '0' });
  private readonly bonusFill = h('div', { cls: 'meter-fill bonus-fill' });

  constructor() {
    this.root = h('div', { cls: 'hud hud-right' });
    const bankRow = (
      tone: PipTone,
      name: string,
      pips: HTMLElement,
      status: HTMLElement,
    ): HTMLElement => {
      const row = h('div', { cls: `bank-row bank-${tone}` }, [
        h('div', { cls: 'bank-head' }, [h('span', { cls: 'bank-name', text: name }), pips]),
        status,
      ]);
      return row;
    };
    const objectives = h(
      'section',
      { cls: 'hud-card objectives-card', attrs: { 'aria-label': 'Objectives' } },
      [
        h('div', { cls: 'hud-label', text: 'RITE OBJECTIVES' }),
        bankRow('cinder', 'CINDER BANK', this.cinder.root, this.cinderStatus),
        bankRow('seals', 'ECLIPSE SEALS', this.seals.root, this.sealsStatus),
        bankRow('sigils', 'HOLLOW SIGILS', this.sigils.root, this.sigilsStatus),
        h('div', { cls: 'hud-note', text: 'Light all three targets in a bank to break its seal.' }),
      ],
    );

    this.bossCard.append(
      h('div', { cls: 'hud-label-row' }, [
        h('span', { cls: 'hud-label boss-label', text: 'BOSS ENCOUNTER' }),
        this.bossTime,
      ]),
      this.bossName,
      h('div', { cls: 'hud-label-row' }, [
        this.bossHp,
        h('span', { cls: 'hud-dim', text: 'HITS' }),
      ]),
      h('div', { cls: 'meter boss-meter' }, [this.bossFill]),
      this.bossWarn,
    );

    this.bonusCard.append(
      h('div', { cls: 'hud-label-row' }, [
        h('span', { cls: 'hud-label bonus-label', text: 'BONUS RITE' }),
        this.bonusTime,
      ]),
      h('div', { cls: 'hud-label-row' }, [
        h('span', { cls: 'bonus-name', text: 'THE NULL VAULT' }),
        h('span', { cls: 'bonus-total' }, [
          h('span', { cls: 'hud-dim', text: 'HAUL ' }),
          this.bonusEarned,
        ]),
      ]),
      h('div', { cls: 'meter bonus-meter' }, [this.bonusFill]),
      h('div', {
        cls: 'hud-note',
        text: 'Raid the vault before the timer expires. All points are kept.',
      }),
    );

    this.root.append(objectives, this.bossCard, this.bonusCard);
  }

  update(ctx: HudContext): void {
    const hud = ctx.hud;
    setPips(this.cinder.pips, hud.cinder);
    setPips(this.seals.pips, hud.seals);
    setPips(this.sigils.pips, hud.sigils);
    setText(
      this.cinderStatus,
      hud.cinder.every(Boolean)
        ? `Forge charge ${hud.cinderCharges} of 3`
        : `${hud.cinderCharges} / 3 charges ${ARROW} Forge Multiball`,
    );
    setText(
      this.sealsStatus,
      hud.seals.every(Boolean)
        ? 'Gate open — enter the Null Vault'
        : 'Opens the Null Vault bonus rite',
    );
    setText(
      this.sigilsStatus,
      hud.sigils.every(Boolean)
        ? hud.boss.active
          ? 'The Hollow Star has answered'
          : 'The altar is stirring'
        : 'Summons the Hollow Star boss',
    );

    const boss = hud.boss;
    this.bossCard.classList.toggle('hidden', !boss.active);
    if (boss.active) {
      setText(this.bossHp, `${boss.hp} / ${boss.maxHp}`);
      setText(this.bossTime, `${Math.max(0, boss.time).toFixed(1)}s`);
      setWidth(this.bossFill, boss.maxHp > 0 ? boss.hp / boss.maxHp : 0);
      const urgent = boss.time <= 5;
      this.bossTime.className = `boss-time${urgent ? ' urgent' : ''}`;
      setText(
        this.bossWarn,
        hud.ballCount === 0
          ? 'No ball in play — the Star will escape'
          : urgent
            ? 'The Star is fading — strike now!'
            : 'Strike the Hollow Star with the ball to banish it.',
      );
      setText(this.bossName, `THE HOLLOW STAR  ${MULTIPLY}${hud.cycle}`);
    }

    const inBonus = hud.mode === 'bonus';
    this.bonusCard.classList.toggle('hidden', !inBonus);
    if (inBonus) {
      const total = Math.max(0.01, 22);
      setText(this.bonusTime, `${Math.max(0, hud.bonusTimer).toFixed(1)}s`);
      setText(this.bonusEarned, padScore(hud.bonusEarned));
      setWidth(this.bonusFill, hud.bonusTimer / total);
      this.bonusTime.className = `bonus-time${hud.bonusTimer <= 5 ? ' urgent' : ''}`;
    }
  }
}

// ---------------------------------------------------------------------------
// Compact HUD for narrow screens (shown above/below the playfield)
// ---------------------------------------------------------------------------

export class CompactHud {
  readonly top: HTMLElement;
  readonly bottom: HTMLElement;
  private readonly score = h('span', { cls: 'compact-score', text: '0' });
  private readonly high = h('span', { cls: 'compact-high', text: 'HIGH 0' });
  private readonly balls = h('span', { cls: 'compact-balls', text: '3 BALLS' });
  private readonly mult = h('span', { cls: 'compact-mult', text: `${MULTIPLY}1` });
  private readonly cycle = h('span', { cls: 'compact-cycle', text: 'CYCLE 1' });
  private readonly pips: Record<PipTone, HTMLElement[]> = {
    cinder: makePips('cinder').pips,
    seals: makePips('seals').pips,
    sigils: makePips('sigils').pips,
  };
  private readonly pipsRoot: HTMLElement;
  private readonly status = h('span', { cls: 'compact-status', text: '' });
  private readonly save = h('span', { cls: 'compact-chip', text: '' });
  private readonly boss = h('span', { cls: 'compact-chip', text: '' });
  private readonly imp = h('span', { cls: 'compact-chip', text: '' });
  private readonly comboFill = h('div', { cls: 'meter-fill combo-fill' });
  private readonly tiltFill = h('div', { cls: 'meter-fill tilt-fill' });
  private readonly chargeFill = h('div', { cls: 'meter-fill charge-fill' });
  private readonly chargeWrap = h('div', { cls: 'compact-charge hidden' }, [
    h('span', { cls: 'compact-charge-label', text: 'CHARGE' }),
    h('div', { cls: 'meter charge-meter' }, [this.chargeFill]),
  ]);
  private readonly bonus = h('span', { cls: 'compact-chip', text: '' });

  constructor() {
    this.pipsRoot = h('div', { cls: 'compact-objectives', attrs: { 'aria-label': 'Objectives' } });
    for (const tone of ['cinder', 'seals', 'sigils'] as const) {
      const group = h('span', { cls: `compact-bank bank-${tone}` });
      for (const pip of this.pips[tone]) group.appendChild(pip);
      this.pipsRoot.appendChild(group);
    }
    this.top = h('div', { cls: 'compact-bar compact-top' }, [
      h('div', { cls: 'compact-score-wrap' }, [this.score, this.high]),
      h('div', { cls: 'compact-stats' }, [this.balls, this.mult, this.cycle]),
    ]);
    this.bottom = h('div', { cls: 'compact-bar compact-bottom' }, [
      h('div', { cls: 'compact-row' }, [this.pipsRoot, this.status]),
      this.chargeWrap,
      h('div', { cls: 'compact-row chips' }, [this.save, this.boss, this.imp, this.bonus]),
      h('div', { cls: 'meter combo-meter compact-combo' }, [this.comboFill]),
      h('div', { cls: 'meter tilt-meter compact-tilt' }, [this.tiltFill]),
    ]);
  }

  update(ctx: HudContext): void {
    const hud = ctx.hud;
    setText(this.score, padScore(hud.score));
    setText(this.high, `HIGH ${padScore(ctx.highScore)}`);
    setText(this.balls, `${hud.ballsLeft} ${hud.ballsLeft === 1 ? 'BALL' : 'BALLS'}`);
    setText(this.mult, `${MULTIPLY}${hud.multiplier}`);
    this.mult.className = `compact-mult${hud.multiplier > 1 ? ' hot' : ''}`;
    setText(this.cycle, `CYCLE ${hud.cycle}`);
    setPips(this.pips.cinder, hud.cinder);
    setPips(this.pips.seals, hud.seals);
    setPips(this.pips.sigils, hud.sigils);
    setText(
      this.status,
      hud.mode === 'bonus'
        ? `NULL VAULT ${Math.max(0, hud.bonusTimer).toFixed(1)}s`
        : hud.isMultiball
          ? `MULTIBALL ${MULTIPLY}${hud.ballCount}`
          : hud.awaitingLaunch
            ? 'HOLD LAUNCH'
            : `BONUS BANK ${padScore(hud.bonusBank)}`,
    );
    setText(this.save, hud.ballSaveSeconds > 0 ? `SAVE ${hud.ballSaveSeconds}s` : '');
    this.save.className = `compact-chip${hud.ballSaveSeconds > 0 ? ' chip-cyan' : ' hidden'}`;
    setText(this.boss, hud.boss.active ? `STAR ${Math.max(0, hud.boss.time).toFixed(0)}s` : '');
    this.boss.className = `compact-chip${hud.boss.active ? ' chip-danger' : ' hidden'}`;
    const impActive = hud.creatureCount > 0 && hud.mode === 'main';
    setText(this.imp, impActive ? `IMP x${hud.creatureCount}` : '');
    this.imp.className = `compact-chip${impActive ? ' chip-violet' : ' hidden'}`;
    setText(this.bonus, '');
    this.bonus.className = 'compact-chip hidden';
    setWidth(this.comboFill, hud.comboTimerFraction);
    setWidth(this.tiltFill, hud.tiltFraction);
    this.tiltFill.className = `meter-fill tilt-fill${hud.tiltFraction >= 0.66 ? ' danger' : ''}`;
    const charging = hud.awaitingLaunch && ctx.launchCharge > 0.01;
    this.chargeWrap.classList.toggle('hidden', !charging);
    if (charging) setWidth(this.chargeFill, ctx.launchCharge);
  }
}
