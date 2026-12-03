// Four more silhouettes: a caged dune buggy, a long-nosed hot rod with bare engine and fat rear
// tyres, a tall box van and a closed endurance prototype with a shark fin.
// wheels list [half track, height, z, radius, width] for each axle.

import { part, box, cylinder, ball } from '../track/shapes.js';
import { profile, mirrored, GLASS, DARK, CHROME, LAMP } from './body-kit.js';

export function buggy(paint, trim) {
  const tube = (w, h, d, at) => part(box(w, h, d), trim, at);
  return {
    wheels: { front: [1.18, 0.6, 1.55, 0.6, 0.46], rear: [1.18, 0.68, -1.4, 0.68, 0.62] },
    paint: [
      part(profile([[-1.5, 0.7], [2.0, 0.65], [2.3, 0.9], [0.9, 1.28], [0.6, 1.1], [-0.7, 1.1], [-0.9, 1.35], [-1.55, 1.3]], 1.4), paint),
      ...mirrored((s) => part(box(0.6, 0.14, 1.1), paint, { x: s * 1.12, y: 1.34, z: 1.55 })),
      part(box(1.5, 0.16, 1.1), paint, { y: 2.55, z: -0.35 }),
    ],
    trim: [
      ...mirrored((s) => tube(0.13, 1.5, 0.13, { x: s * 0.68, y: 1.8, z: 0.45, rx: -0.4 })),
      ...mirrored((s) => tube(0.13, 1.55, 0.13, { x: s * 0.68, y: 1.8, z: -0.95 })),
      ...mirrored((s) => tube(0.13, 0.13, 1.8, { x: s * 0.68, y: 2.46, z: -0.35 })),
      ...mirrored((s) => tube(0.13, 0.13, 1.5, { x: s * 0.68, y: 2.0, z: -1.5, rx: -0.75 })),
      part(ball(0.34, 10, 8), 0xffffff, { y: 1.86, z: -0.35 }),
      part(box(0.5, 0.14, 0.12), GLASS, { y: 1.88, z: -0.03 }),
      part(cylinder(0.5, 0.5, 0.36, 12), DARK, { y: 1.75, z: -1.72, rx: 1.2 }),
      part(box(1.1, 0.5, 0.7), 0x6d7380, { y: 0.95, z: -1.65 }),
      ...[-0.45, 0, 0.45].map((x) => part(ball(0.17, 8, 6), LAMP, { x, y: 2.76, z: 0.2 })),
      tube(1.9, 0.18, 0.18, { y: 0.72, z: 2.4 }),
    ],
    tail: { x: 0.5, y: 1.18, z: -2.02, w: 0.28 },
    exhaust: { x: 0.4, y: 0.75, z: -2.05 },
  };
}

export function roadster(paint, trim) {
  return {
    wheels: { front: [1.14, 0.44, 1.95, 0.44, 0.32], rear: [1.14, 0.72, -1.35, 0.72, 0.78] },
    paint: [
      part(profile([[-2.1, 0.55], [0.3, 0.5], [0.3, 1.38], [-0.35, 1.3], [-0.5, 1.12], [-1.2, 1.16], [-1.6, 1.62, -2.15, 1.2]], 1.6, 0.16), paint),
      part(profile([[0.25, 0.52], [2.35, 0.55], [2.35, 1.05], [0.25, 1.3]], 0.9, 0.18), paint),
      ...mirrored((s) => part(box(0.55, 0.14, 1.35), paint, { x: s * 1.14, y: 1.5, z: -1.35 })),
    ],
    trim: [
      part(box(0.85, 0.35, 0.85), CHROME, { y: 1.38, z: 1.05 }),
      part(box(0.55, 0.3, 0.5), DARK, { y: 1.68, z: 1.1 }),
      ...mirrored((s) => part(cylinder(0.11, 0.11, 2.4, 8), CHROME, { x: s * 0.68, y: 0.72, z: 0.45, rx: Math.PI / 2 })),
      ...[0.75, 1.05, 1.35].flatMap((z) => mirrored((s) => part(cylinder(0.08, 0.08, 0.45, 6), CHROME, { x: s * 0.57, y: 1.05, z, rz: s * 1.1 }))),
      part(box(1.0, 0.8, 0.14), CHROME, { y: 0.92, z: 2.4 }),
      part(box(1.35, 0.42, 0.07), GLASS, { y: 1.58, z: 0.28, rx: -0.35 }),
      part(ball(0.3, 10, 8), 0xf4f6f8, { y: 1.55, z: -0.7 }),
      part(box(0.1, 0.62, 0.5), 0x16171c, { y: 1.58, z: -0.74, sy: 0.9 }),
      ...mirrored((s) => part(box(0.14, 0.75, 0.14), CHROME, { x: s * 0.55, y: 1.55, z: -1.2 })),
      part(box(1.24, 0.14, 0.14), CHROME, { y: 1.93, z: -1.2 }),
      ...mirrored((s) => part(ball(0.2, 8, 6), LAMP, { x: s * 0.72, y: 1.0, z: 2.3 })),
      part(box(1.55, 0.16, 3.9), trim, { y: 0.45, z: 0.15 }),
    ],
    tail: { x: 0.55, y: 0.95, z: -2.2, w: 0.26 },
    exhaust: { x: 0.7, y: 0.6, z: -2.15 },
  };
}

export function van(paint, trim) {
  return {
    wheels: { front: [1.07, 0.52, 1.5, 0.52, 0.42], rear: [1.07, 0.52, -1.5, 0.52, 0.42] },
    paint: [
      part(profile([[-2.4, 0.55], [2.3, 0.55], [2.45, 1.35], [1.9, 1.65], [1.4, 3.0, 0.8, 3.05], [-2.4, 3.05]], 2.14, 0.18), paint),
    ],
    trim: [
      part(box(1.86, 0.9, 0.1), GLASS, { y: 2.27, z: 1.72, rx: -0.4 }),
      ...mirrored((s) => part(box(0.06, 0.66, 0.85), GLASS, { x: s * 1.07, y: 2.3, z: 0.85 })),
      ...mirrored((s) => part(box(0.07, 0.5, 4.5), trim, { x: s * 1.07, y: 1.45, z: -0.1 })),
      ...mirrored((s) => part(box(0.82, 0.7, 0.06), GLASS, { x: s * 0.46, y: 2.4, z: -2.41 })),
      part(box(2.2, 0.3, 0.3), DARK, { y: 0.65, z: 2.4 }),
      part(box(2.2, 0.3, 0.3), DARK, { y: 0.65, z: -2.42 }),
      ...mirrored((s) => part(box(0.4, 0.24, 0.08), LAMP, { x: s * 0.7, y: 1.12, z: 2.46 })),
      part(box(1.9, 0.1, 2.9), DARK, { y: 3.17, z: -0.7 }),
      part(box(0.9, 0.4, 1.3), 0xc9803c, { x: -0.35, y: 3.42, z: -0.2 }),
      part(box(0.7, 0.3, 0.8), 0xe8c27a, { x: 0.45, y: 3.37, z: -1.4, ry: 0.3 }),
    ],
    tail: { x: 0.86, y: 1.3, z: -2.43, w: 0.22 },
    exhaust: { x: 0.7, y: 0.55, z: -2.45 },
  };
}

export function prototype(paint, trim) {
  return {
    wheels: { front: [1.02, 0.46, 1.6, 0.46, 0.46], rear: [1.02, 0.5, -1.5, 0.5, 0.56] },
    paint: [
      part(profile([[-2.4, 0.36], [2.75, 0.3], [2.7, 0.5], [1.4, 0.74], [-2.4, 0.84]], 1.5, 0.08), paint),
      ...mirrored((s) => part(profile([[0.85, 0.35], [2.5, 0.35], [2.35, 0.75, 1.6, 1.12], [1.0, 1.1, 0.85, 0.7]], 0.66, 0.14), paint, { x: s * 0.98 })),
      ...mirrored((s) => part(profile([[-2.3, 0.5], [-0.8, 0.5], [-0.9, 1.15, -1.5, 1.2], [-2.3, 1.0]], 0.66, 0.14), paint, { x: s * 0.98 })),
      part(profile([[-2.4, 0.8], [-0.7, 0.8], [-0.6, 1.4], [-2.4, 2.0]], 0.14, 0.03), paint),
      part(box(2.5, 0.09, 0.55), paint, { y: 1.95, z: -2.42 }),
    ],
    trim: [
      part(profile([[-0.85, 0.75], [1.3, 0.72], [0.8, 1.3, 0.1, 1.42], [-0.55, 1.45, -0.85, 1.1]], 1.05, 0.2), GLASS),
      part(box(0.28, 0.05, 1.35), trim, { y: 0.74, z: 2.0, rx: 0.19 }),
      ...mirrored((s) => part(box(0.08, 0.8, 0.7), trim, { x: s * 1.26, y: 1.65, z: -2.42 })),
      ...mirrored((s) => part(box(0.5, 0.07, 0.1), trim, { x: s * 0.98, y: 0.7, z: -0.1 })),
      ...mirrored((s) => part(box(0.26, 0.16, 0.5), LAMP, { x: s * 0.98, y: 0.95, z: 2.1, rx: 0.5 })),
      part(box(2.65, 0.07, 0.4), DARK, { y: 0.24, z: 2.65 }),
      part(box(2.4, 0.16, 4.4), DARK, { y: 0.32 }),
    ],
    tail: { x: 0.95, y: 0.9, z: -2.42, w: 0.4 },
    exhaust: { x: 0.3, y: 0.55, z: -2.42 },
  };
}
