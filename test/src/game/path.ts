export interface PathPoint {
  x: number;
  y: number;
}

/**
 * Samples a centripetal-ish Catmull-Rom spline through the supplied points.
 * `t` is clamped to 0..1. Returns a new point (not hot-path critical).
 */
export function samplePath(points: readonly PathPoint[], t: number): PathPoint {
  const n = points.length;
  if (n === 0) return { x: 0, y: 0 };
  if (n === 1) return { x: points[0]!.x, y: points[0]!.y };
  const clamped = Math.min(1, Math.max(0, t));
  const scaled = clamped * (n - 1);
  const seg = Math.min(n - 2, Math.floor(scaled));
  const local = scaled - seg;
  const p0 = points[Math.max(0, seg - 1)]!;
  const p1 = points[seg]!;
  const p2 = points[seg + 1]!;
  const p3 = points[Math.min(n - 1, seg + 2)]!;
  const t2 = local * local;
  const t3 = t2 * local;
  const x =
    0.5 *
    (2 * p1.x +
      (-p0.x + p2.x) * local +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
  const y =
    0.5 *
    (2 * p1.y +
      (-p0.y + p2.y) * local +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
  return { x, y };
}
