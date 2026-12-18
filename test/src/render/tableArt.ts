import { TAU, createRng } from '../core/math';
import type { TableDefinition } from '../game/tables/types';
import {
  circle,
  drawMetalWall,
  drawRivets,
  drawRoseWindow,
  gothicArchPath,
  hexToRgba,
  polygonPath,
  roundedRectPath,
  runeRing,
  speckle,
  starPath,
  type Ctx,
} from './artUtils';

export const ART_SCALE = 2;

function verticalGradient(
  ctx: Ctx,
  y0: number,
  y1: number,
  stops: readonly [number, string][],
): void {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, 480, y1 - y0);
}

function radialGlow(ctx: Ctx, x: number, y: number, r: number, color: string, alpha: number): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexToRgba(color, alpha));
  g.addColorStop(0.55, hexToRgba(color, alpha * 0.35));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function bezierCable(
  ctx: Ctx,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  width: number,
  color: string,
  alpha: number,
  highlight = 'rgba(255,255,255,0.2)',
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(2,1,8,0.75)';
  ctx.lineWidth = width + 5;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba(color, alpha);
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  ctx.strokeStyle = highlight;
  ctx.lineWidth = Math.max(1, width * 0.2);
  ctx.beginPath();
  ctx.moveTo(x0 - 1, y0 - width * 0.28);
  ctx.quadraticCurveTo(cx - 1, cy - width * 0.28, x1 - 1, y1 - width * 0.28);
  ctx.stroke();
  ctx.restore();
}

function stoneSeams(ctx: Ctx, x: number, y: number, w: number, h: number, seed: number): void {
  const rng = createRng(seed);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.032)';
  ctx.lineWidth = 1;
  for (let row = 0; row < h / 42; row += 1) {
    const yy = y + row * 42;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
    const offset = row % 2 === 0 ? 0 : 34;
    for (let col = 0; col < 7; col += 1) {
      const xx = x + offset + col * 68 + (rng() - 0.5) * 6;
      if (xx > x) {
        ctx.beginPath();
        ctx.moveTo(xx, yy);
        ctx.lineTo(xx + (rng() - 0.5) * 3, yy + 42);
        ctx.stroke();
      }
    }
  }
  // Sparse cracks for an ancient-stone feel.
  ctx.strokeStyle = 'rgba(132,94,255,0.09)';
  for (let i = 0; i < 34; i += 1) {
    let px = x + rng() * w;
    let py = y + rng() * h;
    ctx.beginPath();
    ctx.moveTo(px, py);
    for (let k = 0; k < 4; k += 1) {
      px += (rng() - 0.5) * 28;
      py += rng() * 16;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function gothicWindow(
  ctx: Ctx,
  cx: number,
  top: number,
  width: number,
  height: number,
  c1: string,
  c2: string,
): void {
  const spring = top + height * 0.32;
  const bottom = top + height;
  ctx.save();
  gothicArchPath(ctx, cx, top, width, spring, bottom);
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, hexToRgba(c1, 0.42));
  g.addColorStop(0.55, hexToRgba(c2, 0.25));
  g.addColorStop(1, 'rgba(4,2,12,0.6)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(5,3,12,0.9)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = hexToRgba(c1, 0.55);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Mullions
  ctx.beginPath();
  ctx.moveTo(cx, spring - 20);
  ctx.lineTo(cx, bottom);
  ctx.moveTo(cx - width * 0.24, spring);
  ctx.lineTo(cx - width * 0.24, bottom);
  ctx.moveTo(cx + width * 0.24, spring);
  ctx.lineTo(cx + width * 0.24, bottom);
  ctx.moveTo(cx - width / 2, spring + (bottom - spring) * 0.42);
  ctx.lineTo(cx + width / 2, spring + (bottom - spring) * 0.42);
  ctx.strokeStyle = 'rgba(5,3,12,0.7)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

function sideMargins(
  ctx: Ctx,
  top: number,
  bottom: number,
  primary: string,
  secondary: string,
  seed: number,
): void {
  const rng = createRng(seed);
  ctx.save();
  for (const x of [0, 464]) {
    const w = x === 0 ? 20 : 16;
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#05030c');
    g.addColorStop(0.5, '#171126');
    g.addColorStop(1, '#090512');
    ctx.fillStyle = g;
    ctx.fillRect(x, top, w, bottom - top);
    // Pipes
    ctx.strokeStyle = hexToRgba(primary, 0.4);
    ctx.lineWidth = 2;
    for (const px of [x + 7, x + 13]) {
      ctx.beginPath();
      ctx.moveTo(px, top);
      ctx.lineTo(px, bottom);
      ctx.stroke();
    }
    ctx.fillStyle = hexToRgba(secondary, 0.55);
    for (let y = top + 22; y < bottom; y += 54) {
      circle(ctx, x + 10 + (rng() - 0.5) * 2, y, 1.8);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawLaunchLane(ctx: Ctx, def: TableDefinition): void {
  const top = 200;
  const bottom = 1744;
  const g = ctx.createLinearGradient(438, 0, 458, 0);
  g.addColorStop(0, '#07040f');
  g.addColorStop(0.5, '#1b1330');
  g.addColorStop(1, '#080512');
  ctx.fillStyle = g;
  ctx.fillRect(438, top, 20, bottom - top);
  ctx.save();
  ctx.strokeStyle = hexToRgba(def.theme.accent, 0.32);
  ctx.lineWidth = 1.4;
  for (let y = top + 44; y < bottom - 20; y += 86) {
    ctx.beginPath();
    ctx.moveTo(443, y + 8);
    ctx.lineTo(448, y);
    ctx.lineTo(453, y + 8);
    ctx.stroke();
  }
  ctx.fillStyle = hexToRgba(def.theme.accent, 0.35);
  ctx.font = '700 9px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(429, 980);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('P L U N G E R   C O N D U I T', 0, 0);
  ctx.restore();
  ctx.restore();
}

/** Paints the cached static background for the main table (480 x 1800 logical units). */
export function paintMainBackground(ctx: Ctx, def: TableDefinition): void {
  const rng = createRng(1987);
  verticalGradient(ctx, 0, 1800, [
    [0, '#060212'],
    [0.28, '#0d0620'],
    [0.53, '#100822'],
    [0.72, '#160817'],
    [1, '#0b0410'],
  ]);

  // Zone glows -------------------------------------------------------------
  radialGlow(ctx, 240, 150, 260, '#5a2bff', 0.24);
  radialGlow(ctx, 225, 322, 190, '#ff2f6d', 0.16);
  radialGlow(ctx, 225, 760, 300, '#17c7c0', 0.15);
  radialGlow(ctx, 225, 870, 180, '#7f4cff', 0.14);
  radialGlow(ctx, 240, 1240, 310, '#ff7a1a', 0.24);
  radialGlow(ctx, 240, 1590, 240, '#ff2e4f', 0.13);
  radialGlow(ctx, 448, 1050, 150, '#3be8ff', 0.1);

  // Stone substrate --------------------------------------------------------
  stoneSeams(ctx, 20, 200, 414, 1348, 77);
  speckle(ctx, 20, 40, 414, 1700, 240, '#b7a8ff', 0.34, 42);
  speckle(ctx, 20, 1100, 414, 620, 110, '#ffb347', 0.32, 43);

  // Upper playfield: rose window and gothic apse ----------------------------
  drawRoseWindow(ctx, 240, 148, 112, 14, ['#ffcf6e', '#d24bd8', '#4fe8ff', '#ff5d73'], 0.62);
  ctx.save();
  gothicArchPath(ctx, 240, 18, 330, 120, 560);
  ctx.strokeStyle = 'rgba(6,3,15,0.85)';
  ctx.lineWidth = 16;
  ctx.stroke();
  ctx.strokeStyle = hexToRgba(def.theme.primary, 0.24);
  ctx.lineWidth = 2;
  ctx.stroke();
  gothicArchPath(ctx, 240, 40, 270, 132, 560);
  ctx.strokeStyle = 'rgba(8,4,18,0.7)';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.strokeStyle = hexToRgba(def.theme.secondary, 0.16);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Apse ribs
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(240 + side * 165, 560);
    ctx.lineTo(240 + side * 165, 130);
    ctx.quadraticCurveTo(240 + side * 155, 72, 240 + side * 78, 40);
    ctx.strokeStyle = 'rgba(7,4,16,0.85)';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(def.theme.primary, 0.2);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();

  // Boss altar seal
  radialGlow(ctx, 225, 322, 120, '#ff3b6b', 0.16);
  ctx.save();
  ctx.strokeStyle = hexToRgba(def.theme.primary, 0.24);
  ctx.lineWidth = 2;
  circle(ctx, 225, 322, 96);
  ctx.stroke();
  circle(ctx, 225, 322, 74);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba(def.theme.danger, 0.2);
  starPath(ctx, 225, 322, 7, 62, 27, 0.2);
  ctx.stroke();
  starPath(ctx, 225, 322, 7, 62, 27, 0.2 + Math.PI);
  ctx.stroke();
  ctx.restore();
  runeRing(ctx, 225, 322, 86, 26, def.theme.accent, 0.32, 5, 0.1);

  // Middle playfield: biomechanical heart, cables and eye -------------------
  ctx.save();
  ctx.strokeStyle = 'rgba(4,2,10,0.9)';
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.ellipse(225, 785, 136, 118, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#5b2a86', 0.5);
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  bezierCable(ctx, 225, 780, 160, 600, 75, 625, 11, '#4a3a8c', 0.7);
  bezierCable(ctx, 225, 780, 292, 600, 375, 632, 11, '#4a3a8c', 0.7);
  bezierCable(ctx, 228, 800, 120, 1035, 58, 1110, 9, '#276c7c', 0.55);
  bezierCable(ctx, 222, 800, 338, 1038, 402, 1106, 9, '#276c7c', 0.55);
  bezierCable(ctx, 215, 772, 60, 760, 35, 690, 6, '#3d7d88', 0.45);
  bezierCable(ctx, 238, 772, 400, 760, 432, 690, 6, '#3d7d88', 0.45);
  // The Veil Eye
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(118, 842);
  ctx.quadraticCurveTo(225, 756, 332, 842);
  ctx.quadraticCurveTo(225, 928, 118, 842);
  ctx.closePath();
  const eyeG = ctx.createRadialGradient(225, 842, 6, 225, 842, 120);
  eyeG.addColorStop(0, hexToRgba(def.theme.secondary, 0.36));
  eyeG.addColorStop(0.6, 'rgba(22,44,86,0.25)');
  eyeG.addColorStop(1, 'rgba(4,2,12,0.1)');
  ctx.fillStyle = eyeG;
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,240,235,0.34)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(4,2,14,0.8)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
  radialGlow(ctx, 225, 842, 64, def.theme.secondary, 0.2);
  runeRing(ctx, 225, 872, 148, 34, def.theme.secondary, 0.2, 9, 0.2);
  runeRing(ctx, 225, 700, 94, 22, def.theme.secondary, 0.24, 10, 0.05);

  // Lower playfield: the forge -------------------------------------------------
  // Fiery cracks
  ctx.save();
  for (let i = 0; i < 18; i += 1) {
    let px = 90 + rng() * 300;
    let py = 1110 + rng() * 300;
    ctx.beginPath();
    ctx.moveTo(px, py);
    for (let k = 0; k < 6; k += 1) {
      px += (rng() - 0.5) * 46;
      py += (rng() - 0.3) * 34;
      ctx.lineTo(px, py);
    }
    ctx.strokeStyle = hexToRgba(def.theme.accent, 0.14 + rng() * 0.18);
    ctx.lineWidth = 1 + rng() * 2;
    ctx.stroke();
  }
  ctx.restore();

  // Stained glass lancets along the lower sides
  gothicWindow(ctx, 54, 1130, 40, 280, '#ff8a2a', '#ff355d');
  gothicWindow(ctx, 400, 1130, 40, 280, '#ff8a2a', '#ff355d');
  gothicWindow(ctx, 56, 1460, 34, 150, '#ffb347', '#b528ff');
  gothicWindow(ctx, 398, 1460, 34, 150, '#ffb347', '#b528ff');

  // Great forge ring
  ctx.save();
  const forge = ctx.createRadialGradient(240, 1290, 20, 240, 1290, 190);
  forge.addColorStop(0, hexToRgba('#ffb347', 0.24));
  forge.addColorStop(0.45, hexToRgba('#ff5a1f', 0.13));
  forge.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = forge;
  circle(ctx, 240, 1290, 195);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,5,16,0.86)';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(240, 1290, 164, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba(def.theme.accent, 0.43);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(240, 1290, 164, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // Gear teeth around the forge mouth
  for (let i = 0; i < 28; i += 1) {
    const a = 0.22 + (i / 27) * (Math.PI - 0.44);
    const r0 = 174;
    const r1 = 186 + (i % 2 === 0 ? 8 : 0);
    ctx.beginPath();
    ctx.moveTo(240 + Math.cos(a) * r0, 1290 + Math.sin(a) * r0);
    ctx.lineTo(240 + Math.cos(a) * r1, 1290 + Math.sin(a) * r1);
    ctx.strokeStyle = 'rgba(12,7,20,0.9)';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(def.theme.accent, 0.3);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
  runeRing(ctx, 240, 1280, 150, 36, def.theme.accent, 0.3, 21, 0.18);

  // Furnace mouth behind the Cinder Bank
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(240, 1418, 128, 62, 0, Math.PI, TAU);
  ctx.lineTo(368, 1442);
  ctx.lineTo(112, 1442);
  ctx.closePath();
  const mouth = ctx.createLinearGradient(0, 1350, 0, 1445);
  mouth.addColorStop(0, 'rgba(255,170,60,0.25)');
  mouth.addColorStop(1, 'rgba(20,6,10,0.8)');
  ctx.fillStyle = mouth;
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,4,12,0.9)';
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.strokeStyle = hexToRgba(def.theme.accent, 0.38);
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let x = 140; x <= 340; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, 1382);
    ctx.lineTo(x - 6, 1440);
    ctx.strokeStyle = 'rgba(8,4,12,0.85)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(def.theme.accent, 0.2);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();

  // Slingshot bodies (dynamic highlights are layered on top at runtime)
  for (const s of def.slings) {
    const isLeft = s.ax < 240;
    const thirdX = isLeft ? 42 : 438;
    polygonPath(ctx, [
      { x: s.ax, y: s.ay },
      { x: s.bx, y: s.by },
      { x: thirdX, y: s.by + 10 },
      { x: thirdX + (isLeft ? 6 : -6), y: s.ay + 34 },
    ]);
    const g = ctx.createLinearGradient(isLeft ? 42 : 438, s.ay, isLeft ? 125 : 355, s.by);
    g.addColorStop(0, '#170b22');
    g.addColorStop(0.6, '#3a172d');
    g.addColorStop(1, '#130813');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,4,12,0.95)';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(def.theme.accent, 0.5);
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Pipework along side walls -------------------------------------------------
  bezierCable(ctx, 30, 610, 48, 720, 28, 860, 5, '#4a3a8c', 0.5);
  bezierCable(ctx, 424, 610, 410, 730, 425, 860, 5, '#4a3a8c', 0.5);
  bezierCable(ctx, 30, 1085, 50, 1180, 28, 1300, 5, '#8c4a3a', 0.5);
  bezierCable(ctx, 424, 1085, 408, 1180, 426, 1300, 5, '#8c4a3a', 0.5);

  // Launch lane backdrop
  drawLaunchLane(ctx, def);
  sideMargins(ctx, 0, 1800, def.theme.primary, def.theme.accent, 14);

  // Ghost section titles
  ctx.save();
  ctx.font = '700 10px "Courier New", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.textAlign = 'left';
  ctx.translate(33, 575);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('I  //  T H E   A P E X', 0, 0);
  ctx.restore();
  ctx.save();
  ctx.font = '700 10px "Courier New", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.textAlign = 'left';
  ctx.translate(33, 1058);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('II  //  T H E   V E I L', 0, 0);
  ctx.restore();
  ctx.save();
  ctx.font = '700 10px "Courier New", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.textAlign = 'left';
  ctx.translate(410, 1790);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('III  //  T H E   F O R G E', 0, 0);
  ctx.restore();

  // Structural walls (drawn last so rails stay crisp) ---------------------------
  for (const s of def.segments) {
    const isPlunger = s.id === 'lane-floor';
    drawMetalWall(
      ctx,
      s.ax,
      s.ay,
      s.bx,
      s.by,
      isPlunger ? '#3b2b22' : def.theme.wall,
      isPlunger ? def.theme.accent : def.theme.wallEdge,
      isPlunger ? 0.25 : 0.38,
      Boolean(s.rail),
    );
    if (!isPlunger && Math.hypot(s.bx - s.ax, s.by - s.ay) > 90) {
      drawRivets(ctx, s.ax, s.ay, s.bx, s.by, 58, 'rgba(210,200,255,0.2)');
    }
  }
  // Arcade drain marker
  ctx.save();
  ctx.font = '700 9px "Courier New", monospace';
  ctx.fillStyle = 'rgba(255,90,110,0.5)';
  ctx.textAlign = 'center';
  ctx.fillText('— D R A I N —', 240, 1786);
  ctx.restore();
}

/** Paints the cached static background for the bonus table (480 x 800 logical units). */
export function paintVaultBackground(ctx: Ctx, def: TableDefinition): void {
  const rng = createRng(404);
  verticalGradient(ctx, 0, 800, [
    [0, '#03101c'],
    [0.4, '#07122c'],
    [0.75, '#130a2e'],
    [1, '#05030f'],
  ]);
  radialGlow(ctx, 240, 290, 330, '#16d7ff', 0.2);
  radialGlow(ctx, 240, 90, 220, '#a55bff', 0.24);
  radialGlow(ctx, 80, 520, 200, '#34ffd2', 0.1);
  radialGlow(ctx, 400, 520, 200, '#a55bff', 0.12);

  // Starfield / floating motes
  speckle(ctx, 20, 20, 440, 660, 190, '#bdf7ff', 0.5, 101);
  speckle(ctx, 20, 20, 440, 660, 70, '#ff8df1', 0.5, 102);

  // Crystal facets in the upper corners
  ctx.save();
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i += 1) {
      const bx = 240 + side * (185 + i * 9 + rng() * 16);
      const by = 64 + i * 34 + rng() * 26;
      const len = 26 + rng() * 28;
      ctx.beginPath();
      ctx.moveTo(bx, by - len);
      ctx.lineTo(bx + 9, by);
      ctx.lineTo(bx - 5, by + 13);
      ctx.lineTo(bx - 10, by - len * 0.3);
      ctx.closePath();
      ctx.fillStyle = hexToRgba(i % 2 === 0 ? '#52efff' : '#a56bff', 0.14 + rng() * 0.12);
      ctx.fill();
      ctx.strokeStyle = hexToRgba('#bff8ff', 0.24);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();

  // Vault door rings behind the arena
  ctx.save();
  for (let i = 0; i < 5; i += 1) {
    circle(ctx, 240, 320, 90 + i * 38);
    ctx.strokeStyle = i % 2 === 0 ? hexToRgba(def.theme.primary, 0.2) : 'rgba(8,6,26,0.7)';
    ctx.lineWidth = i % 2 === 0 ? 2 : 9;
    ctx.stroke();
  }
  runeRing(ctx, 240, 320, 128, 40, def.theme.primary, 0.3, 31, 0.2);
  runeRing(ctx, 240, 320, 204, 56, def.theme.secondary, 0.22, 32, -0.1);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU;
    ctx.beginPath();
    ctx.moveTo(240 + Math.cos(a) * 214, 320 + Math.sin(a) * 214);
    ctx.lineTo(240 + Math.cos(a) * 250, 320 + Math.sin(a) * 250);
    ctx.strokeStyle = 'rgba(90,240,255,0.16)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();

  // Perspective floor grid
  ctx.save();
  ctx.strokeStyle = hexToRgba(def.theme.primary, 0.12);
  ctx.lineWidth = 1;
  for (let y = 610; y <= 800; y += 22) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(460, y);
    ctx.stroke();
  }
  for (let i = -7; i <= 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(240 + i * 34, 600);
    ctx.lineTo(240 + i * 92, 800);
    ctx.stroke();
  }
  ctx.restore();

  // Side crystal pylons
  gothicWindow(ctx, 48, 140, 34, 300, '#3fe8ff', '#7c4dff');
  gothicWindow(ctx, 432, 140, 34, 300, '#3fe8ff', '#7c4dff');
  gothicWindow(ctx, 50, 470, 30, 150, '#ff77e1', '#3fe8ff');
  gothicWindow(ctx, 430, 470, 30, 150, '#ff77e1', '#3fe8ff');

  // Slingshot bodies
  for (const s of def.slings) {
    const isLeft = s.ax < 240;
    const thirdX = isLeft ? 42 : 438;
    polygonPath(ctx, [
      { x: s.ax, y: s.ay },
      { x: s.bx, y: s.by },
      { x: thirdX, y: s.by + 4 },
      { x: thirdX + (isLeft ? 6 : -6), y: s.ay + 26 },
    ]);
    const g = ctx.createLinearGradient(isLeft ? 42 : 438, s.ay, isLeft ? 135 : 345, s.by);
    g.addColorStop(0, '#100b2a');
    g.addColorStop(0.6, '#1c2b56');
    g.addColorStop(1, '#0b071a');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(5,4,14,0.95)';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(def.theme.secondary, 0.55);
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.save();
  ctx.font = '700 10px "Courier New", monospace';
  ctx.fillStyle = 'rgba(190,245,255,0.28)';
  ctx.textAlign = 'center';
  ctx.fillText('T H E   N U L L   V A U L T', 240, 44);
  ctx.restore();

  sideMargins(ctx, 0, 800, def.theme.primary, def.theme.accent, 51);

  // Structural walls
  for (const s of def.segments) {
    drawMetalWall(ctx, s.ax, s.ay, s.bx, s.by, def.theme.wall, def.theme.wallEdge, 0.42, false);
    if (Math.hypot(s.bx - s.ax, s.by - s.ay) > 100) {
      drawRivets(ctx, s.ax, s.ay, s.bx, s.by, 62, 'rgba(200,245,255,0.25)');
    }
  }
  ctx.save();
  ctx.font = '700 9px "Courier New", monospace';
  ctx.fillStyle = 'rgba(255,110,150,0.5)';
  ctx.textAlign = 'center';
  ctx.fillText('— D R A I N —', 240, 790);
  ctx.restore();
}

/** Renders both cached backgrounds to offscreen canvases. */
export function buildBackgroundCanvases(def: TableDefinition): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(def.width * ART_SCALE);
  canvas.height = Math.round(def.height * ART_SCALE);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.scale(ART_SCALE, ART_SCALE);
  if (def.id === 'main') paintMainBackground(ctx, def);
  else paintVaultBackground(ctx, def);
  return canvas;
}

/** Small helper used by the renderer for glow style; exported for reuse. */
export function applyNeon(ctx: Ctx, color: string, blur: number, enabled: boolean): void {
  if (!enabled || blur <= 0) {
    ctx.shadowBlur = 0;
    return;
  }
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}

export { roundedRectPath };
