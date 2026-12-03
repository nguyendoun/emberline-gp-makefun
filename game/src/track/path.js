// A track's control points as an even closed path, with the lookups every other part shares.

import { clamp, lerp, angleDelta } from '../core/math.js';

export const ROAD_HALF = 7.5;
export const WALL_HALF = 12.2;
const STEP = 2;

const catmull = (a, b, c, d, t) =>
	0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);

export function buildPath(points) {
	const n = points.length, dense = [];
	for (let i = 0; i < n; i++) {
		const [a, b, c, d] = [-1, 0, 1, 2].map((k) => points[(i + n + k) % n]);
		for (let k = 0; k < 40; k++) dense.push([0, 1, 2].map((axis) => catmull(a[axis], b[axis], c[axis], d[axis], k / 40)));
	}

	const lengths = [0];
	for (let i = 1; i <= dense.length; i++) {
		const p = dense[i - 1], q = dense[i % dense.length];
		lengths.push(lengths[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
	}
	const total = lengths[dense.length], count = Math.round(total / STEP), step = total / count;
	const wrap = (i) => ((i % count) + count) % count;
	const samples = [];
	for (let i = 0, j = 0; i < count; i++) {
		const s = i * step;
		while (lengths[j + 1] < s) j++;
		const p = dense[j], q = dense[(j + 1) % dense.length];
		const f = (s - lengths[j]) / (lengths[j + 1] - lengths[j] || 1);
		samples.push({ s, x: lerp(p[0], q[0], f), z: lerp(p[1], q[1], f), y: lerp(p[2], q[2], f) });
	}
	samples.forEach((c, i) => {
		const a = samples[wrap(i - 1)], b = samples[wrap(i + 1)];
		const len = Math.hypot(b.x - a.x, b.z - a.z);
		c.tx = (b.x - a.x) / len;
		c.tz = (b.z - a.z) / len;
		c.lx = c.tz;
		c.lz = -c.tx;
		c.heading = Math.atan2(c.tx, c.tz);
		c.slope = (b.y - a.y) / len;
	});
	const raw = samples.map((c, i) => angleDelta(samples[wrap(i + 1)].heading, c.heading) / step);
	samples.forEach((c, i) => {
		c.curve = 0;
		for (let k = -3; k <= 3; k++) c.curve += raw[wrap(i + k)] / 7;
	});

	function nearest(x, z, hint) {
		let best = 0, bestD = Infinity;
		const [from, to] = hint === undefined ? [0, count - 1] : [hint - 12, hint + 12];
		for (let i = from; i <= to; i++) {
			const c = samples[wrap(i)];
			const d = (c.x - x) ** 2 + (c.z - z) ** 2;
			if (d < bestD) [bestD, best] = [d, wrap(i)];
		}
		return best;
	}

	function locate(x, z, i) {
		const c = samples[i];
		const along = clamp((x - c.x) * c.tx + (z - c.z) * c.tz, -step, step);
		return { s: (c.s + along + total) % total, lateral: (x - c.x) * c.lx + (z - c.z) * c.lz, y: c.y + along * c.slope };
	}

	function pointAt(s, lateral = 0) {
		const u = (((s % total) + total) % total) / step;
		const i = Math.floor(u) % count, f = u - Math.floor(u);
		const a = samples[i], b = samples[(i + 1) % count];
		return {
			x: lerp(a.x, b.x, f) + lerp(a.lx, b.lx, f) * lateral,
			z: lerp(a.z, b.z, f) + lerp(a.lz, b.lz, f) * lateral,
			y: lerp(a.y, b.y, f),
			heading: a.heading + angleDelta(b.heading, a.heading) * f,
			index: i,
		};
	}

	const xs = samples.map((c) => c.x), zs = samples.map((c) => c.z);
	const bounds = { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
	return { samples, count, step, length: total, wrap, nearest, locate, pointAt, bounds };
}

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

export function findCorners(path) {
	const corners = [], curve = (i) => path.samples[i].curve;
	for (let i = 0; i < path.count; i++) {
		if (Math.abs(curve(i)) <= 0.022) continue;
		const start = i, side = Math.sign(curve(i));
		let peak = 0;
		for (; i < path.count && curve(i) * side > 0.016; i++) peak = Math.max(peak, Math.abs(curve(i)));
		if (i - start > 5) corners.push({ start, end: i - 1, side, radius: 1 / peak });
	}
	return corners;
}
