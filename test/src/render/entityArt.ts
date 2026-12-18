import { TAU, clamp, padScore } from '../core/math';
import type { GameSession } from '../game/GameSession';
import { samplePath } from '../game/path';
import type { TableRuntime } from '../game/TableRuntime';
import type { BankId, KickerDef, TargetDef, TableTheme } from '../game/tables/types';
import type { Ball } from '../physics/Ball';
import type { CircleCollider, SegmentCollider } from '../physics/colliders';
import type { Flipper, Rotor } from '../physics/Flipper';
import {
  circle,
  drawRoseWindow,
  hexToRgba,
  polygonPath,
  roundedRectPath,
  runeRing,
  starPath,
  type Ctx,
} from './artUtils';

export interface ArtOptions {
  glow: boolean;
  highContrast: boolean;
  colorBlind: boolean;
}

const LEFT_FLIPPER_COLOR = '#ff6fd8';
const RIGHT_FLIPPER_COLOR = '#4fe8ff';

function withGlow(ctx: Ctx, color: string, blur: number, enabled: boolean): void {
  if (enabled && blur > 0) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
  } else {
    ctx.shadowBlur = 0;
  }
}

function targetColor(bank: BankId, theme: TableTheme): string {
  switch (bank) {
    case 'cinder':
      return theme.accent;
    case 'seals':
      return theme.secondary;
    case 'sigils':
      return theme.primary;
    case 'vault':
      return theme.accent;
  }
}

function targetShape(
  ctx: Ctx,
  bank: BankId,
  r: number,
  rotation: number,
  colorBlind: boolean,
): void {
  switch (bank) {
    case 'cinder':
      polygonPath(ctx, [
        { x: 0, y: -r },
        { x: r * 0.92, y: r * 0.72 },
        { x: -r * 0.92, y: r * 0.72 },
      ]);
      break;
    case 'seals':
      // Crescent: ring with an offset cut-out, reinforced by a pattern bar when needed.
      ctx.beginPath();
      ctx.arc(0, 0, r, 0.45, Math.PI * 2 - 0.45);
      ctx.quadraticCurveTo(r * 0.25, 0, Math.cos(0.45) * r, Math.sin(0.45) * r);
      ctx.closePath();
      if (colorBlind) {
        ctx.moveTo(0, r * 0.2);
        ctx.arc(0, r * 0.2, r * 0.18, 0, TAU);
      }
      break;
    case 'sigils':
      starPath(ctx, 0, 0, 5, r, r * 0.46, rotation - Math.PI / 2);
      break;
    case 'vault':
      polygonPath(ctx, [
        { x: 0, y: -r * 1.08 },
        { x: r * 0.82, y: 0 },
        { x: 0, y: r * 1.08 },
        { x: -r * 0.82, y: 0 },
      ]);
      break;
  }
}

// ---------------------------------------------------------------------------
// Animated backdrop layers (drawn before dynamic entities)
// ---------------------------------------------------------------------------

export function drawWorldBackdrop(
  ctx: Ctx,
  table: TableRuntime,
  session: GameSession,
  time: number,
  opts: ArtOptions,
): void {
  const def = table.def;
  const theme = def.theme;
  ctx.save();

  if (def.id === 'main') {
    // Slow breathing glows over the forge and the Veil Eye.
    const pulse = 0.5 + 0.5 * Math.sin(time * 1.7);
    const forge = ctx.createRadialGradient(240, 1300, 10, 240, 1300, 150);
    forge.addColorStop(0, hexToRgba(theme.accent, 0.08 + pulse * 0.07));
    forge.addColorStop(1, hexToRgba(theme.accent, 0));
    ctx.fillStyle = forge;
    ctx.fillRect(80, 1140, 320, 320);

    const eyePulse = 0.5 + 0.5 * Math.sin(time * 1.2 + 1);
    const eyeGlow = ctx.createRadialGradient(225, 842, 4, 225, 842, 120);
    eyeGlow.addColorStop(0, hexToRgba(theme.secondary, 0.07 + eyePulse * 0.07));
    eyeGlow.addColorStop(1, hexToRgba(theme.secondary, 0));
    ctx.fillStyle = eyeGlow;
    ctx.fillRect(100, 720, 250, 240);

    // Floating embers / motes throughout the table.
    for (let i = 0; i < 26; i += 1) {
      const seed = i * 137.51;
      const x = 30 + (Math.sin(seed) * 0.5 + 0.5) * 380;
      const speed = 16 + (i % 5) * 9;
      const y = ((((seed * 3.3 - time * speed) % 1740) + 1740) % 1740) + 30;
      const size = 1 + (i % 3) * 0.55;
      const color = i % 3 === 0 ? theme.secondary : i % 3 === 1 ? theme.primary : theme.accent;
      const a = 0.16 + 0.2 * (0.5 + 0.5 * Math.sin(time * 2 + i));
      ctx.fillStyle = hexToRgba(color, a);
      circle(ctx, x, y, size);
      ctx.fill();
    }

    // Slow rotating tracing arcs on the three great seals.
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = hexToRgba(theme.accent, 0.28);
    ctx.beginPath();
    ctx.arc(240, 1280, 139, time * 0.35, time * 0.35 + 1.25);
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(theme.secondary, 0.28);
    ctx.beginPath();
    ctx.arc(225, 872, 136, -time * 0.3, -time * 0.3 + 1.1);
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(theme.primary, 0.32);
    ctx.beginPath();
    ctx.arc(225, 322, 104, time * 0.4, time * 0.4 + 0.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(225, 322, 104, time * 0.4 + Math.PI, time * 0.4 + Math.PI + 0.5);
    ctx.stroke();

    // ----- Warp Conduit tube (ramp) -----
    for (const ramp of def.ramps) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i <= 30; i += 1) pts.push(samplePath(ramp.path, i / 30));
      const strokePath = (): void => {
        ctx.beginPath();
        pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      };
      strokePath();
      ctx.strokeStyle = 'rgba(2,1,8,0.55)';
      ctx.lineWidth = 22;
      ctx.stroke();
      strokePath();
      ctx.strokeStyle = hexToRgba(theme.secondary, 0.16);
      ctx.lineWidth = 14;
      withGlow(ctx, theme.secondary, 10, opts.glow);
      ctx.stroke();
      ctx.shadowBlur = 0;
      strokePath();
      ctx.strokeStyle = hexToRgba('#c9fbff', 0.34);
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 12]);
      ctx.lineDashOffset = -time * 68;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Entry portal
      drawPortal(
        ctx,
        ramp.entry.x,
        ramp.entry.y,
        ramp.entryRadius,
        time,
        theme.secondary,
        opts.glow,
      );
      // Exit portal
      drawPortal(ctx, ramp.exit.x, ramp.exit.y, 19, -time * 1.2, theme.secondary, opts.glow);
    }

    // ----- Maw Kicker -----
    for (const kicker of def.kickers) drawKicker(ctx, kicker, theme, time, table, opts);

    // ----- Hidden cache alcove -----
    const cache = def.hiddenCache;
    if (cache) {
      ctx.save();
      ctx.translate(cache.x - 4, cache.y);
      ctx.beginPath();
      ctx.moveTo(-22, 25);
      ctx.lineTo(-22, -8);
      ctx.quadraticCurveTo(-20, -28, 4, -30);
      ctx.quadraticCurveTo(28, -28, 30, -8);
      ctx.lineTo(30, 25);
      ctx.closePath();
      ctx.fillStyle = 'rgba(4,2,12,0.82)';
      ctx.fill();
      ctx.strokeStyle = hexToRgba(theme.primary, session.cacheFoundThisBall ? 0.95 : 0.4);
      ctx.lineWidth = 2;
      withGlow(ctx, theme.primary, session.cacheFoundThisBall ? 16 : 6, opts.glow);
      ctx.stroke();
      ctx.shadowBlur = 0;
      // Shimmering dots hide the cache until it is found.
      const found = session.cacheFoundThisBall;
      for (let i = 0; i < 5; i += 1) {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 3.1 + i * 1.7));
        ctx.fillStyle = hexToRgba(found ? '#ffffff' : theme.primary, found ? 0.85 : a * 0.45);
        circle(ctx, -8 + (i % 3) * 9, -8 + (i > 2 ? 10 : 0), found ? 2.2 : 1.3);
        ctx.fill();
      }
      if (found) {
        starPath(ctx, 4, -6, 4, 11, 4, time * 0.8);
        ctx.strokeStyle = '#fff3c4';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Launch lane energy pulses
    const lanePulse = (time * 190) % 92;
    for (let y = 1700 - lanePulse; y > 240; y -= 92) {
      ctx.strokeStyle = hexToRgba(theme.accent, 0.17);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(442, y + 6);
      ctx.lineTo(448, y);
      ctx.lineTo(454, y + 6);
      ctx.stroke();
    }
  } else {
    // ----- Null Vault animated backdrop -----
    ctx.save();
    ctx.translate(240, 320);
    for (let i = 0; i < 4; i += 1) {
      const r = 100 + i * 38 + Math.sin(time * 1.3 + i) * 4;
      ctx.strokeStyle = hexToRgba(i % 2 === 0 ? theme.primary : theme.secondary, 0.2);
      ctx.lineWidth = 2;
      ctx.setLineDash([14 + i * 4, 18 + i * 5]);
      ctx.lineDashOffset = (i % 2 === 0 ? 1 : -1) * time * (22 + i * 6);
      withGlow(ctx, theme.primary, 8, opts.glow);
      circle(ctx, 0, 0, r);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;
    ctx.restore();

    for (let i = 0; i < 24; i += 1) {
      const seed = i * 97.3;
      const x = 30 + (Math.sin(seed) * 0.5 + 0.5) * 420;
      const y = ((seed * 2.1 + time * (12 + (i % 4) * 7)) % 660) + 50;
      const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(time * 2.4 + i * 1.3));
      ctx.fillStyle = hexToRgba(i % 2 === 0 ? theme.primary : theme.accent, a);
      const s = 1 + (i % 3) * 0.8;
      starPath(ctx, x, y, 4, s * 2.2, s * 0.6, time * 0.4 + i);
      ctx.fill();
    }

    // Rotating crystal shards near the arch.
    for (let i = 0; i < 6; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = 240 + side * (150 + (i % 3) * 34);
      const y = 130 + Math.floor(i / 2) * 58 + Math.sin(time * 1.4 + i) * 6;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(time * 0.7 + i) * 0.25 + i);
      polygonPath(ctx, [
        { x: 0, y: -14 },
        { x: 8, y: 0 },
        { x: 0, y: 16 },
        { x: -7, y: 0 },
      ]);
      ctx.fillStyle = hexToRgba(i % 2 === 0 ? theme.primary : theme.secondary, 0.2);
      ctx.fill();
      ctx.strokeStyle = hexToRgba('#d5fbff', 0.45);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawPortal(
  ctx: Ctx,
  x: number,
  y: number,
  radius: number,
  time: number,
  color: string,
  glow: boolean,
): void {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 1.25);
  g.addColorStop(0, hexToRgba('#ffffff', 0.35));
  g.addColorStop(0.35, hexToRgba(color, 0.35));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  circle(ctx, 0, 0, radius * 1.25);
  ctx.fill();
  withGlow(ctx, color, 12, glow);
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = hexToRgba(i === 1 ? '#ffffff' : color, 0.75 - i * 0.15);
    ctx.lineWidth = 2.2 - i * 0.4;
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      radius * (0.55 + i * 0.22),
      time * (1.4 + i * 0.5) + i * 2.1,
      time * (1.4 + i * 0.5) + i * 2.1 + 2.2,
    );
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawKicker(
  ctx: Ctx,
  kicker: KickerDef,
  theme: TableTheme,
  time: number,
  table: TableRuntime,
  opts: ArtOptions,
): void {
  const cooldown = table.kickerCooldowns.get(kicker.id) ?? 0;
  const active = cooldown > 0.4;
  ctx.save();
  ctx.translate(kicker.x, kicker.y);
  const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, kicker.radius * 2.2);
  aura.addColorStop(0, hexToRgba(theme.accent, active ? 0.55 : 0.25));
  aura.addColorStop(0.5, hexToRgba(theme.danger, 0.16));
  aura.addColorStop(1, hexToRgba(theme.accent, 0));
  ctx.fillStyle = aura;
  circle(ctx, 0, 0, kicker.radius * 2.2);
  ctx.fill();

  // Maechanical maw ring with inward teeth.
  ctx.save();
  ctx.rotate(time * (active ? 1.8 : 0.35));
  circle(ctx, 0, 0, kicker.radius + 4);
  ctx.fillStyle = '#120817';
  ctx.fill();
  ctx.strokeStyle = hexToRgba(theme.accent, 0.85);
  ctx.lineWidth = 2.4;
  withGlow(ctx, theme.accent, 10, opts.glow);
  ctx.stroke();
  ctx.shadowBlur = 0;
  const teeth = 10;
  for (let i = 0; i < teeth; i += 1) {
    const a = (i / teeth) * TAU;
    ctx.save();
    ctx.rotate(a);
    polygonPath(ctx, [
      { x: kicker.radius + 1, y: -4 },
      { x: kicker.radius - 8 - (active ? 3 : 0), y: 0 },
      { x: kicker.radius + 1, y: 4 },
    ]);
    ctx.fillStyle = '#c9b9e8';
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,6,18,0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  circle(ctx, 0, 0, kicker.radius - 9);
  const core = ctx.createRadialGradient(-3, -4, 1, 0, 0, kicker.radius - 8);
  core.addColorStop(0, '#1a0912');
  core.addColorStop(0.7, active ? '#ff7a2f' : '#3d121d');
  core.addColorStop(1, '#07030a');
  ctx.fillStyle = core;
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Colliders
// ---------------------------------------------------------------------------

function drawSlings(ctx: Ctx, table: TableRuntime, time: number, opts: ArtOptions): void {
  const def = table.def;
  const theme = def.theme;
  for (const s of def.slings) {
    const col = table.colliders.find((c) => c.id === s.id) as SegmentCollider | undefined;
    const flash = col?.flash ?? 0;
    const isLeft = s.ax < 240;
    const colPoint = isLeft ? 42 : 438;
    const color = isLeft ? theme.accent : theme.secondary;
    ctx.save();
    if (flash > 0.02) {
      ctx.globalCompositeOperation = 'lighter';
      polygonPath(ctx, [
        { x: s.ax, y: s.ay },
        { x: s.bx, y: s.by },
        { x: colPoint, y: s.by + (def.id === 'main' ? 10 : 4) },
        { x: colPoint + (isLeft ? 6 : -6), y: s.ay + (def.id === 'main' ? 34 : 26) },
      ]);
      ctx.fillStyle = hexToRgba(color, flash * 0.5);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    // Bright kicker face.
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(5,3,12,0.95)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(s.ax, s.ay);
    ctx.lineTo(s.bx, s.by);
    ctx.stroke();
    const pulse = 0.72 + 0.2 * Math.sin(time * 3 + s.ax);
    ctx.strokeStyle = hexToRgba(color, clamp(pulse + flash * 0.5, 0, 1));
    ctx.lineWidth = 3.2 + flash * 1.6;
    withGlow(ctx, color, 9 + flash * 14, opts.glow);
    ctx.beginPath();
    ctx.moveTo(s.ax, s.ay);
    ctx.lineTo(s.bx, s.by);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Endpoint studs
    for (const p of [s, { ax: s.bx, ay: s.by }]) {
      circle(ctx, p.ax, p.ay, 4.5);
      ctx.fillStyle = '#1b1230';
      ctx.fill();
      ctx.strokeStyle = hexToRgba(color, 0.9);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      circle(ctx, p.ax - 1, p.ay - 1, 1.5);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawBumper(
  ctx: Ctx,
  col: CircleCollider,
  table: TableRuntime,
  time: number,
  opts: ArtOptions,
): void {
  const def = table.def;
  const theme = def.theme;
  const id = col.id;
  const isVault = def.id === 'vault';
  const isUpper = id.startsWith('bumper-upper');
  const isCore = id === 'vault-core';
  const isVaultWarden = isVault && !isCore;
  const color = isCore ? '#ffe66d' : isUpper || isVaultWarden ? theme.secondary : theme.accent;
  const hot = isCore ? '#fffbe0' : isUpper || isVaultWarden ? '#d6fdff' : '#ffe3a1';
  const r = col.r;
  const flash = col.flash;
  const scale = 1 + flash * 0.1;
  const x = col.x;
  const y = col.y;

  ctx.save();
  // Aura
  const auraR = r * (1.95 + flash * 0.35);
  const aura = ctx.createRadialGradient(x, y, r * 0.4, x, y, auraR);
  aura.addColorStop(0, hexToRgba(color, 0.32 + flash * 0.36));
  aura.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = aura;
  circle(ctx, x, y, auraR);
  ctx.fill();

  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Rotating outer gear / petals
  ctx.save();
  ctx.rotate(time * (isUpper ? 0.9 : isCore ? -0.5 : isVaultWarden ? 0.7 : 0.45) + x * 0.01);
  const teeth = isCore ? 12 : 10;
  for (let i = 0; i < teeth; i += 1) {
    ctx.save();
    ctx.rotate((i / teeth) * TAU);
    const outer = r + 8 + (isCore ? 3 : 0);
    polygonPath(ctx, [
      { x: r - 1, y: -5.5 },
      { x: outer, y: -3 },
      { x: outer + 1.5, y: 0 },
      { x: outer, y: 3 },
      { x: r - 1, y: 5.5 },
    ]);
    ctx.fillStyle = '#191128';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(color, 0.7);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Main metal housing
  circle(ctx, 0, 0, r + 3);
  const housing = ctx.createLinearGradient(-r, -r, r, r);
  housing.addColorStop(0, '#4a3a78');
  housing.addColorStop(0.45, '#1f1735');
  housing.addColorStop(1, '#0c0718');
  ctx.fillStyle = housing;
  ctx.fill();
  ctx.strokeStyle = 'rgba(4,2,10,0.95)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Glowing inner ring
  circle(ctx, 0, 0, r - 3);
  const ring = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
  ring.addColorStop(0, hexToRgba(hot, 0.95));
  ring.addColorStop(0.45, hexToRgba(color, 0.75));
  ring.addColorStop(1, '#1a0f28');
  ctx.fillStyle = ring;
  withGlow(ctx, color, 8 + flash * 14, opts.glow);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = hexToRgba(hot, 0.8);
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Creature eye / iris
  circle(ctx, 0, 0, r * 0.55);
  ctx.fillStyle = '#0a0516';
  ctx.fill();
  const irisR = r * 0.48;
  const iris = ctx.createRadialGradient(-2, -2, 1, 0, 0, irisR);
  iris.addColorStop(0, '#ffffff');
  iris.addColorStop(0.35, hot);
  iris.addColorStop(0.8, color);
  iris.addColorStop(1, hexToRgba(color, 0.3));
  ctx.fillStyle = iris;
  circle(ctx, 0, 0, irisR);
  ctx.fill();
  // Pupil dilates with the hit flash.
  const pupilW = r * 0.2 * (1 - flash * 0.35);
  const pupilH = r * 0.43;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(1, pupilW), pupilH, 0, 0, TAU);
  ctx.fillStyle = '#07030d';
  ctx.fill();
  circle(ctx, -r * 0.15, -r * 0.18, r * 0.1);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fill();

  if (isCore) {
    ctx.strokeStyle = hexToRgba('#fff6c7', 0.75);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = -time * 20;
    circle(ctx, 0, 0, r + 1);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Expanding impact ring
  if (flash > 0.02) {
    ctx.strokeStyle = hexToRgba(color, flash);
    ctx.lineWidth = 3;
    withGlow(ctx, color, 14, opts.glow);
    circle(ctx, 0, 0, r + 9 + (1 - flash) * 18);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function drawTarget(
  ctx: Ctx,
  col: CircleCollider,
  def: TargetDef,
  theme: TableTheme,
  time: number,
  opts: ArtOptions,
): void {
  const color = targetColor(def.bank, theme);
  const r = col.r;
  const flash = col.flash;
  const enabled = col.enabled;
  ctx.save();
  ctx.translate(col.x, col.y);

  // Hexagonal socket
  circle(ctx, 0, 0, r + 5.5);
  ctx.fillStyle = 'rgba(5,3,12,0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,120,190,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * TAU + Math.PI / 6;
    circle(ctx, Math.cos(a) * (r + 7), Math.sin(a) * (r + 7), 1.4);
    ctx.fillStyle = 'rgba(210,200,255,0.45)';
    ctx.fill();
  }

  if (enabled) {
    const aura = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2.1);
    aura.addColorStop(0, hexToRgba(color, 0.36 + flash * 0.3));
    aura.addColorStop(1, hexToRgba(color, 0));
    ctx.fillStyle = aura;
    circle(ctx, 0, 0, r * 2.1);
    ctx.fill();

    ctx.save();
    ctx.scale(1 + flash * 0.25, 1 + flash * 0.25);
    targetShape(ctx, def.bank, r, time * 0.25, opts.colorBlind);
    const grad = ctx.createLinearGradient(-r, -r, r, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, color);
    grad.addColorStop(1, '#1a0b25');
    ctx.fillStyle = grad;
    withGlow(ctx, color, 9 + flash * 14, opts.glow);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = hexToRgba('#ffffff', 0.85);
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Inner rune ticks
    ctx.strokeStyle = hexToRgba('#0b0614', 0.7);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.28, -r * 0.2);
    ctx.lineTo(0, r * 0.24);
    ctx.lineTo(r * 0.28, -r * 0.2);
    ctx.stroke();
    if (opts.colorBlind) {
      // Pattern overlay: two black stripes across the lit shape.
      ctx.strokeStyle = hexToRgba('#0b0614', 0.45);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-r * 0.6, -r * 0.55);
      ctx.lineTo(r * 0.6, -r * 0.55);
      ctx.stroke();
    }
    ctx.restore();
    if (flash > 0.02) {
      ctx.strokeStyle = hexToRgba(color, flash);
      ctx.lineWidth = 2.4;
      circle(ctx, 0, 0, r + 3 + (1 - flash) * 14);
      ctx.stroke();
    }
  } else {
    // Spent / waiting target: dark socket with a small ember of its colour.
    targetShape(ctx, def.bank, r * 0.92, time * 0.1, opts.colorBlind);
    ctx.fillStyle = 'rgba(12,7,22,0.95)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(color, 0.45);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    circle(ctx, 0, 0, 2.6 + 0.7 * Math.sin(time * 4 + col.x));
    ctx.fillStyle = hexToRgba(color, 0.75);
    withGlow(ctx, color, 6, opts.glow);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function drawPost(ctx: Ctx, col: CircleCollider, theme: TableTheme, opts: ArtOptions): void {
  ctx.save();
  circle(ctx, col.x + 1.5, col.y + 2.5, col.r + 2);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fill();
  const g = ctx.createRadialGradient(
    col.x - col.r * 0.35,
    col.y - col.r * 0.35,
    1,
    col.x,
    col.y,
    col.r + 2,
  );
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.3, '#b9a9e8');
  g.addColorStop(0.65, '#3a2a60');
  g.addColorStop(1, '#0d0718');
  circle(ctx, col.x, col.y, col.r + 2);
  ctx.fillStyle = g;
  withGlow(ctx, theme.primary, 6, opts.glow);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = hexToRgba(theme.wallEdge, 0.55);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Rotor, boss, flippers
// ---------------------------------------------------------------------------

function drawRotor(ctx: Ctx, rotor: Rotor, theme: TableTheme, opts: ArtOptions): void {
  const color = theme.secondary;
  ctx.save();
  ctx.translate(rotor.x, rotor.y);

  // Hub aura
  const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, rotor.armLength + 26);
  aura.addColorStop(0, hexToRgba(color, 0.16 + rotor.flash * 0.2));
  aura.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = aura;
  circle(ctx, 0, 0, rotor.armLength + 26);
  ctx.fill();

  for (let arm = 0; arm < rotor.arms; arm += 1) {
    ctx.save();
    ctx.rotate(rotor.angle + (arm * TAU) / rotor.arms);
    // Blade body
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(3,2,8,0.9)';
    ctx.lineWidth = rotor.armRadius * 2 + 6;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(rotor.armLength, 0);
    ctx.stroke();
    const blade = ctx.createLinearGradient(0, -rotor.armRadius, 0, rotor.armRadius);
    blade.addColorStop(0, '#8b7fbd');
    blade.addColorStop(0.45, '#392c5c');
    blade.addColorStop(1, '#120a22');
    ctx.strokeStyle = blade;
    ctx.lineWidth = rotor.armRadius * 2;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(rotor.armLength, 0);
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(color, 0.55 + rotor.flash * 0.45);
    ctx.lineWidth = 1.6;
    withGlow(ctx, color, 7 + rotor.flash * 10, opts.glow);
    ctx.beginPath();
    ctx.moveTo(12, -rotor.armRadius + 1.5);
    ctx.lineTo(rotor.armLength - 6, -rotor.armRadius + 1.5);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Tip blade
    polygonPath(ctx, [
      { x: rotor.armLength - 6, y: -rotor.armRadius - 2 },
      { x: rotor.armLength + 15, y: 0 },
      { x: rotor.armLength - 6, y: rotor.armRadius + 2 },
    ]);
    const tipG = ctx.createLinearGradient(rotor.armLength - 6, 0, rotor.armLength + 15, 0);
    tipG.addColorStop(0, '#2b2048');
    tipG.addColorStop(0.6, hexToRgba(color, 0.85));
    tipG.addColorStop(1, '#ffffff');
    ctx.fillStyle = tipG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(5,3,12,0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Rune notch
    ctx.strokeStyle = hexToRgba('#ffffff', 0.45);
    ctx.lineWidth = 1.2;
    const mid = rotor.armLength * 0.55;
    ctx.beginPath();
    ctx.moveTo(mid - 4, -3);
    ctx.lineTo(mid, 3);
    ctx.lineTo(mid + 4, -3);
    ctx.stroke();
    ctx.restore();
  }

  // Hub eye
  circle(ctx, 0, 0, 17);
  const hub = ctx.createRadialGradient(-5, -5, 2, 0, 0, 18);
  hub.addColorStop(0, '#8977c2');
  hub.addColorStop(0.55, '#24183d');
  hub.addColorStop(1, '#08040f');
  ctx.fillStyle = hub;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(color, 0.85);
  ctx.lineWidth = 2;
  withGlow(ctx, color, 8, opts.glow);
  ctx.stroke();
  ctx.shadowBlur = 0;
  circle(ctx, 0, 0, 6.5);
  ctx.fillStyle = '#08030f';
  ctx.fill();
  circle(ctx, 0, 0, 3.4);
  ctx.fillStyle = hexToRgba(rotor.flash > 0.1 ? '#ffffff' : color, 0.95);
  ctx.fill();
  ctx.restore();
}

function drawBoss(
  ctx: Ctx,
  table: TableRuntime,
  session: GameSession,
  time: number,
  opts: ArtOptions,
): void {
  const def = table.def.boss;
  const col = table.bossCollider;
  const state = session.boss;
  if (!def || !col || !state.active) return;
  const x = col.x;
  const y = col.y;
  const flash = col.flash;
  const invuln = state.invulnerable > 0;
  const hpFraction = state.maxHp > 0 ? state.hp / state.maxHp : 0;
  const color = table.def.theme.danger;
  const accent = table.def.theme.accent;

  ctx.save();
  ctx.translate(x, y);

  // Dread aura
  const auraR = 108 + Math.sin(time * 2.2) * 6;
  const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, auraR);
  aura.addColorStop(0, hexToRgba(color, 0.36 + flash * 0.25));
  aura.addColorStop(0.55, hexToRgba('#5c1cff', 0.16));
  aura.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = aura;
  circle(ctx, 0, 0, auraR);
  ctx.fill();

  // Outer rotating spines
  ctx.save();
  ctx.rotate(time * 0.35);
  ctx.strokeStyle = hexToRgba(color, 0.55);
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU;
    const r0 = 56;
    const r1 = i % 2 === 0 ? 76 : 66;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a + 0.06) * r1, Math.sin(a + 0.06) * r1);
    ctx.lineTo(Math.cos(a + 0.16) * r0, Math.sin(a + 0.16) * r0);
    ctx.stroke();
  }
  ctx.setLineDash([9, 7]);
  circle(ctx, 0, 0, 62);
  ctx.strokeStyle = hexToRgba(accent, 0.5);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Health pips orbiting the creature
  const pipCount = Math.min(12, state.maxHp);
  for (let i = 0; i < pipCount; i += 1) {
    const a = time * 0.7 + (i / pipCount) * TAU;
    const px = Math.cos(a) * 68;
    const py = Math.sin(a) * 68;
    const alive = i < Math.ceil(hpFraction * pipCount - 0.001);
    circle(ctx, px, py, alive ? 2.6 : 1.8);
    ctx.fillStyle = alive ? hexToRgba(accent, 0.95) : 'rgba(80,60,100,0.45)';
    if (alive) withGlow(ctx, accent, 6, opts.glow);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // The Hollow Star body
  const scale = 1 + flash * 0.08;
  ctx.scale(scale, scale);
  ctx.save();
  ctx.rotate(-time * 0.25 + (flash > 0.05 ? Math.sin(time * 80) * 0.09 : 0));
  starPath(ctx, 0, 0, 8, def.r + 16, def.r - 2, 0);
  const body = ctx.createRadialGradient(-8, -10, 3, 0, 0, def.r + 16);
  body.addColorStop(0, '#3d164f');
  body.addColorStop(0.55, '#1a0a2e');
  body.addColorStop(1, '#07030f');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(flash > 0.05 ? '#ffffff' : color, 0.9);
  ctx.lineWidth = 2.4;
  withGlow(ctx, color, 14 + flash * 18, opts.glow);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.restore();

  // Cracked core eye
  circle(ctx, 0, 0, 23);
  ctx.fillStyle = '#07030e';
  ctx.fill();
  ctx.strokeStyle = hexToRgba(color, 0.8);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  const eyeG = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
  eyeG.addColorStop(0, '#fff4f6');
  eyeG.addColorStop(0.28, '#ff8a9c');
  eyeG.addColorStop(0.68, color);
  eyeG.addColorStop(1, '#350817');
  ctx.fillStyle = eyeG;
  ctx.beginPath();
  ctx.ellipse(0, 0, 19, 13 + Math.sin(time * 2.5) * 1.2, 0, 0, TAU);
  ctx.fill();
  // Slit pupil tracks the time oscillation with a menacing wobble.
  ctx.beginPath();
  ctx.ellipse(Math.sin(time * 1.3) * 4, Math.cos(time * 1.1) * 2, 4.5, 11.5, 0, 0, TAU);
  ctx.fillStyle = '#0a030d';
  ctx.fill();
  circle(ctx, -5, -5, 2.4);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fill();

  // Jagged maw below the eye
  ctx.strokeStyle = hexToRgba(accent, 0.7);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-15, 19);
  for (let i = 0; i < 6; i += 1) {
    ctx.lineTo(-15 + i * 6 + 3, 19 + (i % 2 === 0 ? 5 : 0));
  }
  ctx.stroke();

  if (invuln) {
    ctx.strokeStyle = hexToRgba('#9df8ff', 0.45 + 0.3 * Math.sin(time * 14));
    ctx.lineWidth = 2.4;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = time * 40;
    circle(ctx, 0, 0, def.r + 24);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (flash > 0.02) {
    ctx.strokeStyle = hexToRgba('#ffffff', flash * 0.9);
    ctx.lineWidth = 3;
    withGlow(ctx, color, 16, opts.glow);
    circle(ctx, 0, 0, def.r + 22 + (1 - flash) * 26);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function drawFlipper(
  ctx: Ctx,
  flipper: Flipper,
  table: TableRuntime,
  time: number,
  opts: ArtOptions,
): void {
  const theme = table.def.theme;
  const color = flipper.side === 'left' ? LEFT_FLIPPER_COLOR : RIGHT_FLIPPER_COLOR;
  const L = flipper.length;
  const r = flipper.radius;
  const activity = clamp(Math.abs(flipper.angularVelocity) / flipper.angularSpeed, 0, 1);
  const isMini = L < 60;
  ctx.save();
  ctx.translate(flipper.pivotX, flipper.pivotY);
  ctx.rotate(flipper.angle);

  // Motion glow
  const glow = 5 + activity * 16 + (flipper.pressed ? 5 : 0);
  ctx.lineCap = 'round';
  withGlow(ctx, color, glow, opts.glow);
  ctx.strokeStyle = hexToRgba(color, 0.22 + activity * 0.3);
  ctx.lineWidth = 2 * r + 11;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(L - 2, 0);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Dark silhouette
  ctx.strokeStyle = 'rgba(4,2,10,0.95)';
  ctx.lineWidth = 2 * r + 6;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(L - 1, 0);
  ctx.stroke();

  // Bat body with metallic gradient
  const bodyGrad = ctx.createLinearGradient(0, -r, L, r);
  bodyGrad.addColorStop(0, '#31234f');
  bodyGrad.addColorStop(0.45, '#6e5a9f');
  bodyGrad.addColorStop(0.72, '#d9cffa');
  bodyGrad.addColorStop(1, '#5b3a80');
  ctx.strokeStyle = bodyGrad;
  ctx.lineWidth = 2 * r;
  ctx.beginPath();
  ctx.moveTo(3, 0);
  ctx.lineTo(L, 0);
  ctx.stroke();

  // Coloured under-rail
  ctx.strokeStyle = hexToRgba(color, 0.85);
  ctx.lineWidth = 1.8;
  withGlow(ctx, color, 6 + activity * 8, opts.glow);
  ctx.beginPath();
  ctx.moveTo(6, r * 0.62);
  ctx.lineTo(L - 4, r * 0.62);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Specular highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.38)';
  ctx.lineWidth = r * 0.42;
  ctx.beginPath();
  ctx.moveTo(9, -r * 0.45);
  ctx.lineTo(L - 8, -r * 0.45);
  ctx.stroke();

  // Trailing fins (triangular, more pronounced when flipper swings)
  for (let i = 0; i < 3; i += 1) {
    const fx = L * (0.42 + i * 0.15);
    polygonPath(ctx, [
      { x: fx, y: r * 0.7 },
      { x: fx + 6, y: r + 4.5 + activity * 2.5 },
      { x: fx + 10, y: r * 0.7 },
    ]);
    ctx.fillStyle = hexToRgba(color, 0.75);
    ctx.fill();
  }

  // Tip jewel
  circle(ctx, L, 0, r + 0.5);
  const tip = ctx.createRadialGradient(L - 3, -3, 1, L, 0, r + 1);
  tip.addColorStop(0, '#ffffff');
  tip.addColorStop(0.4, color);
  tip.addColorStop(1, '#2a123a');
  ctx.fillStyle = tip;
  ctx.fill();
  ctx.strokeStyle = 'rgba(5,3,12,0.9)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Pivot bearing
  circle(ctx, 0, 0, r + 5);
  const hub = ctx.createRadialGradient(-3, -3, 1, 0, 0, r + 6);
  hub.addColorStop(0, '#bcaee6');
  hub.addColorStop(0.5, '#2d2148');
  hub.addColorStop(1, '#090611');
  ctx.fillStyle = hub;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(color, 0.85);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  circle(ctx, 0, 0, 3);
  ctx.fillStyle = activity > 0.2 || flipper.pressed ? '#ffffff' : hexToRgba(color, 0.85);
  withGlow(ctx, color, 6, opts.glow);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (!isMini) {
    // Side marker: left flippers get a circle, right flippers a diamond.
    ctx.fillStyle = hexToRgba('#ffffff', 0.6 + 0.25 * Math.sin(time * 4 + flipper.pivotX));
    if (flipper.side === 'left') {
      circle(ctx, L * 0.32, 0, 1.6);
      ctx.fill();
    } else {
      polygonPath(ctx, [
        { x: L * 0.32, y: -2.2 },
        { x: L * 0.32 + 2.2, y: 0 },
        { x: L * 0.32, y: 2.2 },
        { x: L * 0.32 - 2.2, y: 0 },
      ]);
      ctx.fill();
    }
  }
  void theme;
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Main entity pass
// ---------------------------------------------------------------------------

export function drawTableEntities(
  ctx: Ctx,
  table: TableRuntime,
  session: GameSession,
  time: number,
  opts: ArtOptions,
): void {
  const def = table.def;
  drawWorldBackdrop(ctx, table, session, time, opts);
  drawSlings(ctx, table, time, opts);

  for (const col of table.colliders) {
    if (col.shape !== 'circle' || !col.enabled) continue;
    if (col.kind === 'bumper') drawBumper(ctx, col, table, time, opts);
  }
  for (const col of table.colliders) {
    if (col.shape !== 'circle') continue;
    if (col.kind === 'post') drawPost(ctx, col, def.theme, opts);
  }
  for (const col of table.colliders) {
    if (col.shape !== 'circle' || col.kind !== 'target') continue;
    const target = table.targetDef(col.id);
    if (target) drawTarget(ctx, col, target, def.theme, time, opts);
  }
  for (const rotor of table.rotors) drawRotor(ctx, rotor, def.theme, opts);
  drawBoss(ctx, table, session, time, opts);
  for (const flipper of table.flippers) drawFlipper(ctx, flipper, table, time, opts);
}

export function drawBalls(
  ctx: Ctx,
  table: TableRuntime,
  theme: TableTheme,
  time: number,
  opts: ArtOptions,
): void {
  for (const ball of table.balls) {
    if (ball.drained) continue;
    drawBall(ctx, ball, theme, time, opts);
  }
}

function drawBall(ctx: Ctx, ball: Ball, theme: TableTheme, time: number, opts: ArtOptions): void {
  const x = ball.x;
  const y = ball.y;
  const r = ball.radius;

  // Motion streak (free flight) or conduit/held effects.
  ctx.save();
  if (ball.state === 'free' && ball.speed > 180) {
    const speed = Math.min(ball.speed, 2600);
    const nx = ball.vx / ball.speed;
    const ny = ball.vy / ball.speed;
    const len = Math.min(46, 10 + (speed / 2600) * 44);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 1; i <= 5; i += 1) {
      const d = (i / 5) * len;
      ctx.fillStyle = hexToRgba(i % 2 === 0 ? theme.primary : '#bfe9ff', 0.14 * (1 - i / 6));
      circle(ctx, x - nx * d, y - ny * d, r * (1 - i * 0.11));
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  } else if (ball.state === 'ramp' && ball.rampPath.length > 1) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 1; i <= 4; i += 1) {
      const t = Math.max(0, ball.rampT - i * 0.022);
      const p = samplePath(ball.rampPath, t);
      ctx.fillStyle = hexToRgba(theme.secondary, 0.22 - i * 0.04);
      circle(ctx, p.x, p.y, r * (1 - i * 0.1));
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  } else if (ball.state === 'held') {
    for (let i = 0; i < 3; i += 1) {
      const phase = (time * 2.4 + i * 0.33) % 1;
      ctx.strokeStyle = hexToRgba(theme.accent, (1 - phase) * 0.75);
      ctx.lineWidth = 1.8;
      circle(ctx, x, y, r + phase * 22);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  circle(ctx, x + 2.5, y + 3.5, r + 1);
  ctx.fill();

  // Outer glow
  const glow = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 2.4);
  glow.addColorStop(0, 'rgba(190,235,255,0.34)');
  glow.addColorStop(0.5, hexToRgba(theme.primary, 0.14));
  glow.addColorStop(1, hexToRgba(theme.primary, 0));
  ctx.fillStyle = glow;
  circle(ctx, x, y, r * 2.4);
  ctx.fill();

  // Steel sphere
  const sphere = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.1, x, y, r);
  sphere.addColorStop(0, '#ffffff');
  sphere.addColorStop(0.22, '#f0f3ff');
  sphere.addColorStop(0.55, '#a8b0d6');
  sphere.addColorStop(0.82, '#565a84');
  sphere.addColorStop(1, '#1b1830');
  ctx.fillStyle = sphere;
  withGlow(ctx, opts.highContrast ? '#ffffff' : '#bfe9ff', 8, opts.glow);
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = opts.highContrast ? 'rgba(255,255,255,0.95)' : 'rgba(8,5,16,0.9)';
  ctx.lineWidth = opts.highContrast ? 2 : 1.4;
  ctx.stroke();

  // Spin markers clipped to the sphere
  ctx.save();
  circle(ctx, x, y, r - 0.6);
  ctx.clip();
  ctx.translate(x, y);
  ctx.rotate(ball.angle);
  ctx.strokeStyle = 'rgba(22,16,48,0.62)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, -0.6, 0.7);
  ctx.stroke();
  ctx.fillStyle = 'rgba(40,22,70,0.65)';
  circle(ctx, r * 0.42, -r * 0.18, 1.7);
  ctx.fill();
  ctx.fillStyle = hexToRgba('#ff6f91', 0.85);
  polygonPath(ctx, [
    { x: -r * 0.45, y: -r * 0.5 },
    { x: -r * 0.18, y: -r * 0.62 },
    { x: -r * 0.25, y: -r * 0.3 },
  ]);
  ctx.fill();
  ctx.restore();

  // Specular highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.82)';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.68, Math.PI * 1.04, Math.PI * 1.44);
  ctx.stroke();
  ctx.restore();
}

/** Popup text drawn in world space (called by Renderer after particles). */
export function drawPopup(
  ctx: Ctx,
  popup: {
    x: number;
    y: number;
    text: string;
    points?: number;
    color: string;
    life: number;
    maxLife: number;
  },
): void {
  const p = clamp(popup.life / popup.maxLife, 0, 1);
  const e = 1 - p;
  const alpha = p < 0.25 ? p / 0.25 : 1;
  const rise = 8 + e * 38;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const x = clamp(popup.x, 70, 410);
  const y = popup.y - rise;
  ctx.font = '700 10px "Courier New", monospace';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(4,2,10,0.9)';
  ctx.strokeText(popup.text, x, y - 13);
  ctx.fillStyle = '#f4edff';
  ctx.fillText(popup.text, x, y - 13);
  if (popup.points !== undefined) {
    ctx.font = '900 18px "Trebuchet MS", "Arial Black", sans-serif';
    const scoreText = `+${padScore(popup.points)}`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(4,2,10,0.92)';
    ctx.strokeText(scoreText, x, y + 4);
    ctx.fillStyle = popup.color;
    ctx.fillText(scoreText, x, y + 4);
  }
  ctx.restore();
}

export { drawRoseWindow, roundedRectPath, runeRing };
