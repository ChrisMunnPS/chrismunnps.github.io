import { createRng, TAU } from '../core/math';

export type Ctx = CanvasRenderingContext2D;

export function hexToRgba(hex: string, alpha: number): string {
  let h = hex.replace('#', '');
  if (h.length === 3)
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  const n = Number.parseInt(h, 16);
  if (!Number.isFinite(n) || h.length !== 6) return `rgba(255,255,255,${alpha})`;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha))})`;
}

export function roundedRectPath(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function polygonPath(ctx: Ctx, points: readonly { x: number; y: number }[]): void {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0]!.x, points[0]!.y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i]!.x, points[i]!.y);
  ctx.closePath();
}

export function starPath(
  ctx: Ctx,
  cx: number,
  cy: number,
  spikes: number,
  outer: number,
  inner: number,
  rotation = 0,
): void {
  ctx.beginPath();
  const total = spikes * 2;
  for (let i = 0; i < total; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rotation + (i / total) * TAU - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function circle(ctx: Ctx, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(0, r), 0, TAU);
}

export function gothicArchPath(
  ctx: Ctx,
  cx: number,
  top: number,
  width: number,
  springY: number,
  bottom: number,
): void {
  const left = cx - width / 2;
  const right = cx + width / 2;
  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(left, springY);
  ctx.quadraticCurveTo(left, top + (springY - top) * 0.32, cx, top);
  ctx.quadraticCurveTo(right, top + (springY - top) * 0.32, right, springY);
  ctx.lineTo(right, bottom);
  ctx.closePath();
}

/** Decorative ring of ticks, dots and abstract glyphs (never real-world symbols). */
export function runeRing(
  ctx: Ctx,
  cx: number,
  cy: number,
  radius: number,
  count: number,
  color: string,
  alpha: number,
  seed = 1,
  rotation = 0,
): void {
  const rng = createRng(seed);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.strokeStyle = hexToRgba(color, alpha);
  ctx.fillStyle = hexToRgba(color, alpha);
  ctx.lineWidth = 1.2;
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * TAU;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const kind = Math.floor(rng() * 4);
    ctx.save();
    ctx.translate(cos * radius, sin * radius);
    ctx.rotate(a + Math.PI / 2);
    ctx.beginPath();
    if (kind === 0) {
      ctx.moveTo(-3, 3);
      ctx.lineTo(0, -4);
      ctx.lineTo(3, 3);
    } else if (kind === 1) {
      ctx.arc(0, 0, 2.4, 0, Math.PI);
      ctx.moveTo(-3, 0);
      ctx.lineTo(3, 0);
    } else if (kind === 2) {
      ctx.moveTo(0, -4);
      ctx.lineTo(0, 4);
      ctx.moveTo(-3, -1);
      ctx.lineTo(3, 1);
    } else {
      ctx.arc(0, 0, 2.6, 0, TAU);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** Draws one structural rail/wall segment with a metallic core and neon edge. */
export function drawMetalWall(
  ctx: Ctx,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  core: string,
  edge: string,
  glowAlpha: number,
  rail = false,
): void {
  const width = rail ? 9 : 7;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = 'rgba(0,0,0,0.65)';
  ctx.lineWidth = width + 6;
  ctx.beginPath();
  ctx.moveTo(ax, ay + 2);
  ctx.lineTo(bx, by + 2);
  ctx.stroke();

  ctx.strokeStyle = core;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(edge, 0.55 + glowAlpha * 0.4);
  ctx.lineWidth = rail ? 3.2 : 2.2;
  if (glowAlpha > 0) {
    ctx.shadowColor = edge;
    ctx.shadowBlur = 8 + glowAlpha * 8;
  }
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Specular highlight along the upper/inner edge.
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ax, ay - 2);
  ctx.lineTo(bx, by - 2);
  ctx.stroke();
  ctx.restore();
}

/** Adds rivets evenly along a wall segment. */
export function drawRivets(
  ctx: Ctx,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  spacing: number,
  color: string,
): void {
  const len = Math.hypot(bx - ax, by - ay);
  if (len < spacing) return;
  const count = Math.floor(len / spacing);
  const nx = -(by - ay) / len;
  const ny = (bx - ax) / len;
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 1; i < count; i += 1) {
    const t = i / count;
    circle(ctx, ax + (bx - ax) * t, ay + (by - ay) * t, 1.4);
    ctx.fill();
    circle(ctx, ax + (bx - ax) * t + nx * 2.2, ay + (by - ay) * t + ny * 2.2, 0.9);
    ctx.fill();
  }
  ctx.restore();
}

/** Stained-glass style rose window used in background art. */
export function drawRoseWindow(
  ctx: Ctx,
  cx: number,
  cy: number,
  radius: number,
  petals: number,
  colors: readonly string[],
  alpha = 1,
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  const bg = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
  bg.addColorStop(0, hexToRgba(colors[0] ?? '#ffffff', 0.9));
  bg.addColorStop(0.4, hexToRgba(colors[1] ?? colors[0] ?? '#ffffff', 0.55));
  bg.addColorStop(1, 'rgba(4,2,12,0.92)');
  circle(ctx, cx, cy, radius);
  ctx.fillStyle = bg;
  ctx.fill();

  for (let ring = 0; ring < 3; ring += 1) {
    const r = radius * (0.32 + ring * 0.24);
    circle(ctx, cx, cy, r);
    ctx.strokeStyle = 'rgba(8,5,18,0.85)';
    ctx.lineWidth = Math.max(2, radius * 0.04);
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(colors[2] ?? '#ffd27a', 0.4);
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  for (let i = 0; i < petals; i += 1) {
    const a = (i / petals) * TAU;
    const a2 = a + TAU / petals / 2;
    const c = colors[(i + 1) % colors.length] ?? '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * radius * 0.12, cy + Math.sin(a) * radius * 0.12);
    ctx.quadraticCurveTo(
      cx + Math.cos(a - 0.22) * radius * 0.66,
      cy + Math.sin(a - 0.22) * radius * 0.66,
      cx + Math.cos(a) * radius * 0.92,
      cy + Math.sin(a) * radius * 0.92,
    );
    ctx.quadraticCurveTo(
      cx + Math.cos(a + 0.22) * radius * 0.66,
      cy + Math.sin(a + 0.22) * radius * 0.66,
      cx + Math.cos(a2) * radius * 0.34,
      cy + Math.sin(a2) * radius * 0.34,
    );
    ctx.closePath();
    ctx.fillStyle = hexToRgba(c, 0.26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(6,3,14,0.8)';
    ctx.lineWidth = Math.max(2, radius * 0.035);
    ctx.stroke();
  }

  circle(ctx, cx, cy, radius * 0.16);
  ctx.fillStyle = 'rgba(5,3,12,0.9)';
  ctx.fill();
  ctx.strokeStyle = hexToRgba(colors[2] ?? '#ffe6a3', 0.7);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

/** Deterministic specks / embers baked into background stone. */
export function speckle(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  color: string,
  alpha: number,
  seed: number,
): void {
  const rng = createRng(seed);
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const size = 0.6 + rng() * 1.8;
    ctx.fillStyle = hexToRgba(color, alpha * (0.3 + rng() * 0.7));
    circle(ctx, px, py, size);
    ctx.fill();
  }
  ctx.restore();
}
