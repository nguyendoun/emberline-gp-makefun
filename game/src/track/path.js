// Turns a track's control points into an evenly spaced closed path, with the tangent, curvature
// and nearest-point lookups that physics, rivals, meshes and the minimap all share.

import { clamp } from '../core/math.js';

export const ROAD_HALF = 7.5;
export const WALL_HALF = 12.2;
const STEP = 2;

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3);
}

export function buildPath(points) {
  const dense = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [points[(i + n - 1) % n], points[i], points[(i + 1) % n], points[(i + 2) % n]];
    for (let k = 0; k < 40; k++) {
      const t = k / 40;
      dense.push([catmull(a[0], b[0], c[0], d[0], t), catmull(a[1], b[1], c[1], d[1], t), catmull(a[2], b[2], c[2], d[2], t)]);
    }
  }

  // Walk the dense polyline and keep a sample every STEP metres.
  const lengths = [0];
  for (let i = 1; i <= dense.length; i++) {
    const p = dense[i - 1], q = dense[i % dense.length];
    lengths.push(lengths[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  const total = lengths[dense.length];
  const count = Math.round(total / STEP);
  const step = total / count;
  const samples = [];
  let j = 0;
  for (let i = 0; i < count; i++) {
    const s = i * step;
    while (lengths[j + 1] < s) j++;
    const p = dense[j], q = dense[(j + 1) % dense.length];
    const f = (s - lengths[j]) / (lengths[j + 1] - lengths[j] || 1);
    samples.push({ s, x: p[0] + (q[0] - p[0]) * f, z: p[1] + (q[1] - p[1]) * f, y: p[2] + (q[2] - p[2]) * f });
  }

  for (let i = 0; i < count; i++) {
    const a = samples[(i + count - 1) % count], b = samples[(i + 1) % count], c = samples[i];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    c.tx = (b.x - a.x) / len;
    c.tz = (b.z - a.z) / len;
    c.lx = c.tz;   // unit normal pointing to the driver's left
    c.lz = -c.tx;
    c.heading = Math.atan2(c.tx, c.tz);
    c.slope = (b.y - a.y) / len;
  }
  // Signed curvature (positive bends left), smoothed over a few samples.
  const raw = samples.map((c, i) => {
    const b = samples[(i + 1) % count];
    let d = b.heading - c.heading;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    return d / step;
  });
  samples.forEach((c, i) => {
    let sum = 0;
    for (let k = -3; k <= 3; k++) sum += raw[(i + k + count) % count];
    c.curve = sum / 7;
  });

  const wrap = (i) => ((i % count) + count) % count;

  /** The sample nearest to (x, z). With a hint it searches only around it, so a car never jumps roads. */
  function nearest(x, z, hint) {
    let best = 0, bestD = Infinity;
    const from = hint === undefined ? 0 : hint - 12;
    const to = hint === undefined ? count - 1 : hint + 12;
    for (let i = from; i <= to; i++) {
      const c = samples[wrap(i)];
      const d = (c.x - x) ** 2 + (c.z - z) ** 2;
      if (d < bestD) { bestD = d; best = wrap(i); }
    }
    return best;
  }

  /** Where (x, z) sits relative to the road near sample i: distance along, offset to the left and height. */
  function locate(x, z, i) {
    const c = samples[i];
    const along = (x - c.x) * c.tx + (z - c.z) * c.tz;
    const lateral = (x - c.x) * c.lx + (z - c.z) * c.lz;
    return { s: (c.s + clamp(along, -step, step) + total) % total, lateral, y: c.y + clamp(along, -step, step) * c.slope };
  }

  /** The point at distance s along the loop, `lateral` metres left of the centre line. */
  function pointAt(s, lateral = 0) {
    const u = (((s % total) + total) % total) / step;
    const i = Math.floor(u) % count, f = u - Math.floor(u);
    const a = samples[i], b = samples[(i + 1) % count];
    const lx = a.lx + (b.lx - a.lx) * f, lz = a.lz + (b.lz - a.lz) * f;
    return {
      x: a.x + (b.x - a.x) * f + lx * lateral,
      z: a.z + (b.z - a.z) * f + lz * lateral,
      y: a.y + (b.y - a.y) * f,
      heading: a.heading + Math.atan2(Math.sin(b.heading - a.heading), Math.cos(b.heading - a.heading)) * f,
      index: i,
    };
  }

  const bounds = {
    minX: Math.min(...samples.map((c) => c.x)), maxX: Math.max(...samples.map((c) => c.x)),
    minZ: Math.min(...samples.map((c) => c.z)), maxZ: Math.max(...samples.map((c) => c.z)),
  };

  return { samples, count, step, length: total, wrap, nearest, locate, pointAt, bounds };
}

/** The speed a car can carry at each sample, counting the braking needed for the corners ahead. */
export function speedProfile(path, grip, brake, top) {
  const v = path.samples.map((c) => Math.min(top, Math.sqrt(grip / Math.max(Math.abs(c.curve), 1e-4))));
  for (let pass = 0; pass < 2; pass++) {
    for (let i = path.count - 1; i >= 0; i--) {
      const next = v[(i + 1) % path.count];
      v[i] = Math.min(v[i], Math.sqrt(next * next + 2 * brake * path.step));
    }
  }
  return v;
}

/** The corners worth a warning sign: where the bend is tight, listed once each with its turning side. */
export function findCorners(path) {
  const corners = [];
  let i = 0;
  while (i < path.count) {
    if (Math.abs(path.samples[i].curve) > 0.022) {
      const start = i, side = Math.sign(path.samples[i].curve);
      let peak = 0;
      while (i < path.count && path.samples[i].curve * side > 0.016) {
        peak = Math.max(peak, Math.abs(path.samples[i].curve));
        i++;
      }
      if (i - start > 5) corners.push({ start, end: i - 1, side, radius: 1 / peak });
    }
    i++;
  }
  return corners;
}
