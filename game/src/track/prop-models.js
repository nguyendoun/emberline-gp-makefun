// Roadside models, each built from primitives and welded into a single geometry for instancing.

import { part, weld, box, cylinder, cone, ball, rock } from './shapes.js';

export function palmTree() {
  const parts = [];
  for (let i = 0; i < 5; i++) parts.push(part(cylinder(0.28 - i * 0.025, 0.33 - i * 0.025, 1.5, 6), i % 2 ? 0x9b6b3f : 0x87582f, { x: i * i * 0.06, y: 0.7 + i * 1.4, rz: -i * 0.07 }));
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2;
    parts.push(part(cone(0.62, 3.8, 4), k % 2 ? 0x2f9e44 : 0x40b852, {
      x: 1.5 + Math.cos(a) * 1.6, y: 7.25, z: Math.sin(a) * 1.6, ry: -a, rz: -Math.PI / 2 - 0.35, sz: 0.28,
    }));
  }
  parts.push(part(ball(0.34, 6, 5), 0x6b4423, { x: 1.5, y: 6.9 }));
  return weld(parts);
}

export function pineTree(snowy) {
  const leaf = snowy ? 0x1f5a52 : 0x2f7d46;
  const parts = [part(cylinder(0.3, 0.42, 1.4, 6), 0x5a3d28, { y: 0.6 })];
  for (let i = 0; i < 3; i++) {
    parts.push(part(cone(2.3 - i * 0.52, 2.7, 7), leaf, { y: 2.2 + i * 1.55 }));
    if (snowy) parts.push(part(cone(1.35 - i * 0.3, 1.2, 7), 0xf2f8ff, { y: 3.05 + i * 1.55 }));
  }
  return weld(parts);
}

export function mapleTree(leaf) {
  return weld([
    part(cylinder(0.28, 0.45, 3.2, 6), 0x5a3a28, { y: 1.5 }),
    part(rock(2.1), leaf, { y: 4.4 }),
    part(rock(1.45), leaf, { x: 1.4, y: 3.6, z: 0.3, ry: 0.7 }),
    part(rock(1.35), leaf, { x: -1.25, y: 3.9, z: -0.5, ry: 1.9 }),
    part(rock(1.2), leaf, { x: 0.2, y: 5.9, z: 0.2, ry: 2.6 }),
  ]);
}

export function deadTree() {
  const bark = 0x1c1418;
  return weld([
    part(cylinder(0.18, 0.42, 4.4, 5), bark, { y: 2.1 }),
    part(cylinder(0.07, 0.16, 2.2, 4), bark, { x: 0.7, y: 3.6, rz: -0.9 }),
    part(cylinder(0.06, 0.14, 1.8, 4), bark, { x: -0.55, y: 3.0, rz: 1.0 }),
    part(cylinder(0.04, 0.1, 1.4, 4), bark, { y: 4.8, z: 0.3, rx: 0.6 }),
    part(ball(0.16, 5, 4), 0xff7a1a, { x: 1.55, y: 4.25 }),
  ]);
}

export function cactus() {
  const green = 0x3f8a4d;
  return weld([
    part(cylinder(0.45, 0.52, 4.6, 7), green, { y: 2.2 }),
    part(ball(0.45, 7, 5), green, { y: 4.5 }),
    part(cylinder(0.27, 0.27, 1.2, 6), green, { x: 0.75, y: 2.1, rz: Math.PI / 2 }),
    part(cylinder(0.27, 0.27, 1.7, 6), green, { x: 1.25, y: 2.95 }),
    part(cylinder(0.25, 0.25, 1.0, 6), green, { x: -0.7, y: 3.0, rz: Math.PI / 2 }),
    part(cylinder(0.25, 0.25, 1.1, 6), green, { x: -1.12, y: 3.55 }),
    part(ball(0.18, 5, 4), 0xff5d8f, { y: 5.0 }),
  ]);
}

export function boulder(hex) {
  return weld([
    part(rock(1.4), hex, { y: 0.55, sy: 0.75 }),
    part(rock(0.8), hex, { x: 1.35, y: 0.25, z: 0.4, ry: 1.1 }),
  ]);
}

export function bush(hex) {
  return weld([
    part(rock(0.8), hex, { y: 0.4 }),
    part(rock(0.55), hex, { x: 0.75, y: 0.28, z: 0.2, ry: 0.8 }),
    part(rock(0.5), hex, { x: -0.6, y: 0.24, z: -0.3, ry: 2.1 }),
  ]);
}

export function house(wallHex, roofHex, windowHex) {
  const parts = [
    part(box(6, 3.6, 4.6), wallHex, { y: 1.6 }),
    part(cone(4.5, 2.4, 4), roofHex, { y: 4.55, ry: Math.PI / 4, sz: 0.8 }),
    part(box(0.7, 1.5, 0.7), roofHex, { x: 1.7, y: 4.7 }),
    part(box(1.0, 1.9, 0.12), 0x4a3526, { y: 0.95, z: 2.33 }),
  ];
  for (const x of [-1.9, 1.9]) {
    parts.push(part(box(1.05, 1.0, 0.12), windowHex, { x, y: 2.0, z: 2.33 }));
    parts.push(part(box(1.05, 1.0, 0.12), windowHex, { x, y: 2.0, z: -2.33 }));
  }
  return weld(parts);
}

export function sailboat() {
  return weld([
    part(box(6, 1.2, 2.2), 0xf6f3ea, { y: 0.35 }),
    part(box(6.2, 0.3, 2.3), 0xd9362b, { y: 0.0 }),
    part(cylinder(0.12, 0.12, 7, 5), 0x6b5844, { y: 4.2 }),
    part(cone(2.3, 5.8, 3), 0xffffff, { x: 0.95, y: 4.4, sz: 0.08 }),
    part(cone(1.4, 4.4, 3), 0xff7a2f, { x: -0.8, y: 3.8, sz: 0.08 }),
  ]);
}

export function lampPost() {
  return weld([
    part(cylinder(0.13, 0.18, 6, 6), 0x2c3550, { y: 3 }),
    part(box(1.5, 0.16, 0.16), 0x2c3550, { x: 0.65, y: 6 }),
    part(box(0.7, 0.24, 0.45), 0xfff0b0, { x: 1.3, y: 5.84 }),
  ]);
}

export function flagPole(cloth) {
  return weld([
    part(cylinder(0.08, 0.1, 5.4, 5), 0xd8dde6, { y: 2.7 }),
    part(box(2.0, 1.15, 0.07), cloth, { x: 1.05, y: 4.75 }),
  ]);
}
