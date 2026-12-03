// Stormbreak Quay: yellow gantry cranes straddling the road, stacked cargo and a beacon tower.

import * as THREE from 'three';
import { WALL_HALF } from '../track/path.js';
import { part, solid, box, cylinder, cone } from '../track/shapes.js';
import { createRandom } from '../core/random.js';

const CARGO = [0xd9452f, 0x2f78c4, 0xe9a21f, 0x2f9068, 0xd8dde4, 0x8c3f8a];

function crane(path, s) {
  const at = path.pointAt(s);
  const reach = WALL_HALF + 3, yellow = 0xffc21a, steel = 0x2a303c;
  const parts = [
    part(box(reach * 2 + 14, 1.5, 1.8), yellow, { x: 5, y: 17 }),
    part(box(3.4, 2.6, 3), 0xe8ecf2, { x: 9, y: 15 }),
    part(box(0.18, 5, 0.18), steel, { x: -5, y: 13.6 }),
    part(box(7, 2.8, 3), 0xd9452f, { x: -5, y: 11.8 }),
    part(box(0.5, 11, 0.5), yellow, { y: 23 }),
    part(box(18, 0.2, 0.2), steel, { x: -8, y: 22.6, rz: 0.55 }),
    part(box(22, 0.2, 0.2), steel, { x: 11, y: 22.6, rz: -0.46 }),
  ];
  for (const side of [-1, 1]) {
    for (const z of [-3, 3]) parts.push(part(box(0.9, 18, 0.9), yellow, { x: side * reach, y: 8, z: z * 0.7, rx: -z * 0.02 }));
    parts.push(part(box(1.8, 0.8, 6.4), steel, { x: side * reach, y: 0.2 }));
    parts.push(part(box(0.6, 0.6, 5), yellow, { x: side * reach, y: 9 }));
  }
  return solid(parts, at.x, at.y, at.z, true, at.heading);
}

export function harbourCranes(path, terrain) {
  const group = new THREE.Group();
  group.add(crane(path, 118), crane(path, path.length * 0.44), crane(path, path.length * 0.76));
  const random = createRandom(29);
  for (let s = 40, n = 0; s < path.length; s += 31, n++) {
    const at = path.pointAt(s, (n % 2 ? 1 : -1) * (WALL_HALF + random.range(6, 11)));
    if (terrain.roadDistance(at.x, at.z) < WALL_HALF + 5) continue;
    const parts = [];
    const tall = 1 + Math.floor(random() * 3);
    for (let level = 0; level < tall; level++) {
      const tint = random.pick(CARGO), shift = random.range(-0.8, 0.8);
      parts.push(part(box(2.9, 2.7, 7), tint, { x: shift, y: 1.3 + level * 2.8 }));
      for (let rib = -3; rib <= 3; rib++) parts.push(part(box(3.02, 2.4, 0.14), 0x20242c, { x: shift, y: 1.3 + level * 2.8, z: rib }));
    }
    group.add(solid(parts, at.x, Math.max(at.y, terrain.heightAt(at.x, at.z)) - 0.2, at.z, true, at.heading + random.range(-0.15, 0.15)));
  }
  const at = path.pointAt(path.length * 0.14, -34);
  const parts = [part(cylinder(7, 9, 5, 9), 0x6c7078, { y: 0 })];
  for (let i = 0; i < 5; i++) parts.push(part(cylinder(2.8 - i * 0.22, 3 - i * 0.22, 5, 12), i % 2 ? 0xf2f0ea : 0x20242c, { y: 4.5 + i * 5 }));
  parts.push(part(cone(2.8, 2.8, 12), 0xd9452f, { y: 31 }));
  group.add(solid(parts, at.x, at.y, at.z));
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(7, 70, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
  );
  beam.geometry.translate(0, -35, 0);
  beam.rotation.z = Math.PI / 2 - 0.06;
  beam.position.set(at.x, at.y + 28, at.z);
  group.add(beam);
  return group;
}
