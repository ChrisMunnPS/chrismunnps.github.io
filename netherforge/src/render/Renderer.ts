import { clamp, createRng, TAU } from '../core/math';
import type { BannerTone, BurstKind, GameEvent } from '../game/events';
import type { GameSession } from '../game/GameSession';
import type { TableRuntime } from '../game/TableRuntime';
import type { Settings } from '../config/settings';
import { drawBalls, drawPopup, drawTableEntities, type ArtOptions } from './entityArt';
import { buildBackgroundCanvases } from './tableArt';
import { circle, hexToRgba, type Ctx } from './artUtils';

export const VIEW_WIDTH = 480;
export const VIEW_HEIGHT = 800;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: BurstKind;
  rot: number;
  vr: number;
  gravity: number;
}

interface Ring {
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
  maxRadius: number;
  kind: BurstKind;
}

interface Popup {
  x: number;
  y: number;
  text: string;
  points?: number;
  color: string;
  life: number;
  maxLife: number;
}

interface Banner {
  title: string;
  subtitle?: string;
  tone: BannerTone;
  life: number;
  maxLife: number;
}

const BANNER_COLORS: Record<BannerTone, string> = {
  gold: '#ffd27a',
  cyan: '#78f6ff',
  violet: '#c7a5ff',
  crimson: '#ff7c98',
  white: '#ffffff',
};

const MAX_PARTICLES = 360;

function qualityDpr(quality: Settings['graphics']['quality']): number {
  if (quality === 'low') return 1;
  if (quality === 'medium') return 1.5;
  if (typeof window === 'undefined') return 2;
  return Math.min(2, window.devicePixelRatio || 1);
}

/**
 * Canvas 2D renderer. The table art is painted once into offscreen caches and
 * reused every frame; all dynamic entities, particles and overlays are drawn
 * in logical 480 x 800 space and scaled to the display size.
 */
export class Renderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: Ctx;
  private backgrounds: Partial<Record<'main' | 'vault', HTMLCanvasElement>> = {};

  private time = 0;
  private camY = 0;
  private camInit = false;
  private shake = 0;
  private flash = { color: '#ffffff', alpha: 0, decay: 0 };
  private particles: Particle[] = [];
  private rings: Ring[] = [];
  private popups: Popup[] = [];
  private banner: Banner | null = null;
  private rng = createRng(90210);

  private backingW = 0;
  private backingH = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) throw new Error('Canvas 2D is not available in this browser.');
    this.ctx = ctx;
    this.resize();
  }

  /** Resizes the backing store to match the element's CSS size and DPR. */
  resize(quality: Settings['graphics']['quality'] = 'high'): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width || this.canvas.clientWidth || VIEW_WIDTH);
    const dpr = qualityDpr(quality);
    const targetW = Math.min(1920, Math.round(cssW * dpr));
    const targetH = Math.round(targetW * (VIEW_HEIGHT / VIEW_WIDTH));
    if (targetW !== this.backingW || targetH !== this.backingH) {
      this.backingW = targetW;
      this.backingH = targetH;
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  /** Builds (or returns) the cached static art canvas for a table. */
  private backgroundFor(def: TableRuntime['def']): HTMLCanvasElement {
    const cached = this.backgrounds[def.id];
    if (cached) return cached;
    const built = buildBackgroundCanvases(def);
    this.backgrounds[def.id] = built;
    return built;
  }

  /** Warm both backgrounds outside of a gameplay frame. */
  warmBackgrounds(main: TableRuntime['def'], vault: TableRuntime['def']): void {
    this.backgroundFor(main);
    this.backgroundFor(vault);
  }

  clearTransient(): void {
    this.particles = [];
    this.rings = [];
    this.popups = [];
    this.banner = null;
    this.shake = 0;
    this.flash.alpha = 0;
  }

  resetCamera(): void {
    this.camInit = false;
  }

  /** Consumes a domain event for visual effects. */
  handleEvent(event: GameEvent, settings: Settings): void {
    const a11y = settings.accessibility;
    const motion = a11y.reducedMotion;
    switch (event.type) {
      case 'popup':
        this.popups.push({
          x: event.x,
          y: event.y,
          text: event.text,
          ...(event.points !== undefined ? { points: event.points } : {}),
          color: event.color,
          life: 1.25,
          maxLife: 1.25,
        });
        if (this.popups.length > 14) this.popups.shift();
        break;
      case 'banner':
        this.banner = {
          title: event.title,
          ...(event.subtitle !== undefined ? { subtitle: event.subtitle } : {}),
          tone: event.tone,
          life: 2.4,
          maxLife: 2.4,
        };
        break;
      case 'burst':
        this.spawnBurst(event.x, event.y, event.color, event.count, event.kind, motion);
        break;
      case 'shake':
        if (!motion) this.shake = Math.min(26, Math.max(this.shake, event.amount));
        break;
      case 'flash': {
        const alpha = a11y.reducedFlashing ? Math.min(0.1, event.alpha * 0.35) : event.alpha;
        if (motion) {
          this.flash = { color: event.color, alpha: Math.min(alpha, 0.08), decay: 1.8 };
        } else if (alpha >= this.flash.alpha) {
          this.flash = { color: event.color, alpha, decay: 2.6 };
        }
        break;
      }
      default:
        break;
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    color: string,
    count: number,
    kind: BurstKind,
    reducedMotion: boolean,
  ): void {
    const budget = reducedMotion ? 0.35 : 1;
    const n = Math.max(3, Math.round(count * budget));
    if (kind === 'ring') {
      this.rings.push({
        x,
        y,
        color,
        life: 0.62,
        maxLife: 0.62,
        maxRadius: 34 + Math.min(46, count * 1.6),
        kind,
      });
      // A couple of rings for major bursts.
      if (count >= 24) {
        this.rings.push({
          x,
          y,
          color: '#ffffff',
          life: 0.44,
          maxLife: 0.44,
          maxRadius: 22 + Math.min(30, count),
          kind,
        });
      }
      // And a handful of sparks for texture.
      if (n > 10) this.emitParticles(x, y, color, Math.min(n, 18), 'shards', reducedMotion);
      return;
    }
    this.emitParticles(x, y, color, n, kind, reducedMotion);
  }

  private emitParticles(
    x: number,
    y: number,
    color: string,
    count: number,
    kind: BurstKind,
    reducedMotion: boolean,
  ): void {
    for (let i = 0; i < count; i += 1) {
      if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
      const angle = this.rng() * TAU;
      const speed = kind === 'smoke' ? 14 + this.rng() * 26 : 70 + this.rng() * 230;
      const life = kind === 'smoke' ? 0.8 + this.rng() * 0.6 : 0.28 + this.rng() * 0.42;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (kind === 'smoke' ? 22 : 0),
        life,
        maxLife: life,
        size:
          kind === 'smoke'
            ? 4 + this.rng() * 6
            : kind === 'shards'
              ? 2.4 + this.rng() * 3.4
              : 1.2 + this.rng() * 2.2,
        color,
        kind,
        rot: this.rng() * TAU,
        vr: (this.rng() - 0.5) * 14,
        gravity: kind === 'smoke' ? -8 : 210,
      });
    }
    if (reducedMotion) {
      // Particles stay meaningful but remain bounded.
      while (this.particles.length > MAX_PARTICLES * 0.5) this.particles.shift();
    }
  }

  /**
   * Renders one frame. `dt` is wall-clock seconds since the previous frame
   * (for visual timers only); gameplay physics runs on its own fixed clock.
   */
  render(session: GameSession, dt: number, launchCharge: number, settings: Settings): void {
    const ctx = this.ctx;
    const step = clamp(dt, 0, 0.05);
    this.time += step;

    // Advance visual effects with real time.
    this.advanceEffects(step, settings);

    const sx = this.backingW / VIEW_WIDTH;
    const sy = this.backingH / VIEW_HEIGHT;

    // Reset transform and clear with a deep ink colour.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;
    ctx.setLineDash([]);
    ctx.fillStyle = '#04020a';
    ctx.fillRect(0, 0, this.backingW, this.backingH);

    const table = session.activeTable;
    const def = table.def;
    const isMain = def.id === 'main';
    const bg = this.backgroundFor(def);

    // Camera follows the interesting part of the main table; the bonus table
    // always fits in a single screen.
    let targetCam = 0;
    if (isMain) {
      if (session.status === 'idle') {
        // Slow cinematic drift behind the main menu and overlays.
        targetCam = 420 + Math.sin(this.time * 0.11) * 300;
      } else {
        const focus = clamp(session.cameraFocusY(), 0, def.height);
        targetCam = clamp(focus - VIEW_HEIGHT * 0.5, 0, Math.max(0, def.height - VIEW_HEIGHT));
      }
    }
    if (!this.camInit) {
      this.camY = targetCam;
      this.camInit = true;
    } else {
      const k = 1 - Math.exp(-step * 6.5);
      this.camY += (targetCam - this.camY) * k;
      // Never let the view leave the table.
      this.camY = clamp(this.camY, 0, Math.max(0, def.height - VIEW_HEIGHT));
    }

    const cameraY = this.camY;
    const shakeX = this.shake > 0.05 ? (this.rng() * 2 - 1) * this.shake * 0.55 : 0;
    const shakeY = this.shake > 0.05 ? (this.rng() * 2 - 1) * this.shake * 0.55 : 0;

    ctx.setTransform(sx, 0, 0, sy, shakeX * sx, shakeY * sy);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.clip();

    // Static cached table art, cropped to the camera window.
    const bgScale = bg.width / def.width;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      bg,
      0,
      Math.round(cameraY * bgScale),
      bg.width,
      Math.min(bg.height - Math.round(cameraY * bgScale), Math.round(VIEW_HEIGHT * bgScale)),
      0,
      0,
      VIEW_WIDTH,
      Math.min(bg.height - Math.round(cameraY * bgScale), Math.round(VIEW_HEIGHT * bgScale)) /
        bgScale,
    );

    ctx.translate(0, -cameraY);

    const artOpts: ArtOptions = {
      glow: settings.graphics.quality !== 'low' && !settings.accessibility.reducedFlashing,
      highContrast: settings.accessibility.highContrast,
      colorBlind: settings.accessibility.colorBlindPatterns,
    };

    // Animated art, entities, balls, then effects.
    drawTableEntities(ctx, table, session, this.time, artOpts);
    drawBalls(ctx, table, def.theme, this.time, artOpts);

    // Launch charge ring on the awaiting ball / plunger.
    if (session.awaitingLaunch && launchCharge > 0.015) {
      this.drawPlungerCharge(ctx, table, launchCharge);
    }

    // World-space particles and rings.
    this.drawEffects(ctx);

    // Popups in world space.
    for (const p of this.popups) drawPopup(ctx, p);

    ctx.restore();

    // Screen-space overlays (do not scroll).
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    this.drawScreenOverlays(ctx, settings, launchCharge, session);
  }

  private advanceEffects(step: number, settings: Settings): void {
    const slow = settings.accessibility.reducedMotion ? 0.55 : 1;
    this.shake = Math.max(
      0,
      this.shake - step * 34 * (settings.accessibility.reducedMotion ? 2.4 : 1),
    );
    if (this.flash.alpha > 0)
      this.flash.alpha = Math.max(0, this.flash.alpha - step * this.flash.decay);
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i]!;
      p.life -= step * slow;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * step * slow;
      p.y += p.vy * step * slow;
      p.vy += p.gravity * step * slow;
      p.vx *= 1 - 1.6 * step;
      if (p.kind !== 'smoke') p.vy *= 1 - 0.6 * step;
      p.rot += p.vr * step;
    }
    for (let i = this.rings.length - 1; i >= 0; i -= 1) {
      this.rings[i]!.life -= step;
      if (this.rings[i]!.life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i -= 1) {
      this.popups[i]!.life -= step;
      if (this.popups[i]!.life <= 0) this.popups.splice(i, 1);
    }
    if (this.banner) {
      this.banner.life -= step;
      if (this.banner.life <= 0) this.banner = null;
    }
  }

  private drawPlungerCharge(ctx: Ctx, table: TableRuntime, charge: number): void {
    const def = table.def;
    const launch = def.launch;
    if (!launch) return;
    const x = launch.ballX;
    const y = launch.ballY;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hue =
      charge < launch.sweetMin ? '#5bdcff' : charge <= launch.sweetMax ? '#ffe06d' : '#ff5c7a';
    const aura = ctx.createRadialGradient(x, y, 2, x, y, 30 + charge * 24);
    aura.addColorStop(0, hexToRgba(hue, 0.34 + charge * 0.3));
    aura.addColorStop(1, hexToRgba(hue, 0));
    ctx.fillStyle = aura;
    circle(ctx, x, y, 30 + charge * 24);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(hue, 0.9);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x, y, 18 + charge * 10, -Math.PI / 2, -Math.PI / 2 + TAU * charge);
    ctx.stroke();
    // Range ticks for the sweet spot.
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    for (const t of [launch.sweetMin, launch.sweetMax]) {
      const a = -Math.PI / 2 + TAU * t;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17);
      ctx.lineTo(x + Math.cos(a) * 22, y + Math.sin(a) * 22);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawEffects(ctx: Ctx): void {
    ctx.save();
    for (const r of this.rings) {
      const t = 1 - r.life / r.maxLife;
      const radius = r.maxRadius * (1 - Math.pow(1 - t, 2.2));
      ctx.strokeStyle = hexToRgba(r.color, (1 - t) * 0.8);
      ctx.lineWidth = Math.max(0.6, 3.2 * (1 - t));
      ctx.globalCompositeOperation = 'lighter';
      circle(ctx, r.x, r.y, radius);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const p of this.particles) {
      const a = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.kind === 'smoke') {
        ctx.fillStyle = hexToRgba(p.color, a * 0.2);
        circle(ctx, 0, 0, p.size * (1.6 - a * 0.6));
        ctx.fill();
      } else if (p.kind === 'shards') {
        ctx.fillStyle = hexToRgba(p.color, a * 0.95);
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 1.5);
        ctx.lineTo(p.size * 0.7, p.size);
        ctx.lineTo(-p.size * 0.7, p.size * 0.6);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = hexToRgba(p.color, a * 0.95);
        ctx.lineWidth = p.size * 0.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-p.vx * 0.022, -p.vy * 0.022);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  private drawScreenOverlays(
    ctx: Ctx,
    settings: Settings,
    launchCharge: number,
    session: GameSession,
  ): void {
    // Vignette inks the edges like a curved cabinet monitor.
    const vignette = ctx.createRadialGradient(
      VIEW_WIDTH / 2,
      VIEW_HEIGHT / 2,
      VIEW_HEIGHT * 0.34,
      VIEW_WIDTH / 2,
      VIEW_HEIGHT / 2,
      VIEW_HEIGHT * 0.74,
    );
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.46)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // Flash overlay.
    if (this.flash.alpha > 0.004) {
      ctx.fillStyle = hexToRgba(this.flash.color, clamp(this.flash.alpha, 0, 0.85));
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    }

    // Tilt warning border.
    const tilt = session.getHud().tiltFraction;
    if (tilt > 0.56 || session.getHud().tilted) {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 9);
      const alpha = session.getHud().tilted
        ? 0.75
        : clamp((tilt - 0.56) / 0.34, 0, 1) * (0.28 + pulse * 0.35);
      const g = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
      g.addColorStop(0, hexToRgba('#ff335f', alpha));
      g.addColorStop(0.22, hexToRgba('#ff335f', 0));
      g.addColorStop(0.78, hexToRgba('#ff335f', 0));
      g.addColorStop(1, hexToRgba('#ff335f', alpha));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    }

    // Ball save glow at the bottom.
    const hud = session.getHud();
    if (hud.ballSaveSeconds > 0 && session.status === 'playing') {
      const a = 0.18 + 0.12 * Math.sin(this.time * (hud.ballSaveSeconds < 2 ? 14 : 5));
      const g = ctx.createLinearGradient(0, VIEW_HEIGHT - 90, 0, VIEW_HEIGHT);
      g.addColorStop(0, 'rgba(80,240,255,0)');
      g.addColorStop(1, hexToRgba('#50f0ff', a));
      ctx.fillStyle = g;
      ctx.fillRect(0, VIEW_HEIGHT - 90, VIEW_WIDTH, 90);
    }

    // Bottom launch meter (also mirrors the DOM meter, but stays visible in fullscreen/canvas recordings).
    if (session.awaitingLaunch && session.status === 'playing') {
      const launch = session.activeTable.def.launch;
      if (launch) {
        const x = VIEW_WIDTH / 2 - 104;
        const y = VIEW_HEIGHT - 44;
        const w = 208;
        const h = 12;
        ctx.save();
        ctx.fillStyle = 'rgba(5,3,14,0.78)';
        ctx.beginPath();
        ctx.roundRect(x - 6, y - 14, w + 12, h + 28, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(160,140,220,0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 6);
        ctx.fill();
        // Sweet spot band.
        ctx.fillStyle = 'rgba(255,224,109,0.4)';
        ctx.fillRect(x + w * launch.sweetMin, y, w * (launch.sweetMax - launch.sweetMin), h);
        const c = clamp(launchCharge, 0, 1);
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, '#53d8ff');
        g.addColorStop(0.56, '#ffe06d');
        g.addColorStop(0.82, '#ff6c8d');
        g.addColorStop(1, '#ff2e59');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(x, y, Math.max(6, w * c), h, 6);
        ctx.fill();
        const sweet = c >= launch.sweetMin && c <= launch.sweetMax;
        ctx.font = '700 9px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = sweet ? '#ffe06d' : 'rgba(238,230,255,0.86)';
        ctx.fillText(
          sweet ? 'SWEET SPOT — RELEASE!' : 'HOLD TO CHARGE  ·  RELEASE TO LAUNCH',
          VIEW_WIDTH / 2,
          y - 20,
        );
        ctx.restore();
      }
    }

    // Top banner.
    if (this.banner) {
      this.drawBanner(ctx, this.banner, settings);
    }
  }

  private drawBanner(ctx: Ctx, banner: Banner, settings: Settings): void {
    const elapsed = banner.maxLife - banner.life;
    const fadeIn = clamp(elapsed / 0.22, 0, 1);
    const fadeOut = clamp(banner.life / 0.4, 0, 1);
    const alpha = Math.min(fadeIn, fadeOut) * (settings.accessibility.reducedMotion ? 1 : 0.96);
    const y = 128 - (1 - fadeIn) * 14;
    const color = BANNER_COLORS[banner.tone];
    ctx.save();
    ctx.globalAlpha = alpha;
    const band = ctx.createLinearGradient(0, 0, VIEW_WIDTH, 0);
    band.addColorStop(0, 'rgba(4,2,12,0)');
    band.addColorStop(0.2, 'rgba(4,2,12,0.78)');
    band.addColorStop(0.8, 'rgba(4,2,12,0.78)');
    band.addColorStop(1, 'rgba(4,2,12,0)');
    ctx.fillStyle = band;
    ctx.fillRect(0, y - 26, VIEW_WIDTH, banner.subtitle ? 66 : 50);
    ctx.strokeStyle = hexToRgba(color, 0.55);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(50, y - 26);
    ctx.lineTo(VIEW_WIDTH - 50, y - 26);
    ctx.moveTo(70, y + (banner.subtitle ? 40 : 24));
    ctx.lineTo(VIEW_WIDTH - 70, y + (banner.subtitle ? 40 : 24));
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 25px "Trebuchet MS", "Arial Black", sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(3,1,10,0.9)';
    ctx.strokeText(banner.title, VIEW_WIDTH / 2, y);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur =
      settings.graphics.quality === 'low' || settings.accessibility.reducedFlashing ? 0 : 16;
    ctx.fillText(banner.title, VIEW_WIDTH / 2, y);
    ctx.shadowBlur = 0;
    if (banner.subtitle) {
      ctx.font = '700 10px "Courier New", monospace';
      ctx.fillStyle = 'rgba(244,238,255,0.92)';
      ctx.fillText(banner.subtitle, VIEW_WIDTH / 2, y + 23);
    }
    ctx.restore();
  }
}
