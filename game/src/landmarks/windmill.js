// Amberwood Ring: a tall windmill, a red covered bridge over the road and hay bales.

import * as THREE from 'three';
import { WALL_HALF } from '../track/path.js';
import { part, solid, box, cylinder, cone } from '../track/shapes.js';
import { createRandom } from '../core/random.js';

function mill(at, ground) {
  const parts = [
    part(cylinder(4.2, 7, 24, 8), 0xf1e4cb, { y: 12 }),
    part(cone(5.6, 6.5, 8), 0x8c3422, { y: 27.2 }),
    part(box(2.4, 4.2, 0.5), 0x5a3a28, { y: 2.1, z: 6.7 }),
    part(cylinder(0.9, 0.9, 2.6, 8), 0x3a2a20, { y: 22, z: 5.4, rx: Math.PI / 2 }),
  ];
  for (let k = 0; k < 4; k++) {
    const a = k * (Math.PI / 2) + 0.55;
    parts.push(part(box(0.5, 17, 0.35), 0x5a3a28, { x: -Math.sin(a) * 8.5, y: 22 + Math.cos(a) * 8.5, z: 6.6, rz: a }));
    parts.push(part(box(3.2, 12.5, 0.18), 0xfff6e2, { x: -Math.sin(a) * 10.4 + Math.cos(a) * 1.75, y: 22 + Math.cos(a) * 10.4 + Math.sin(a) * 1.75, z: 6.55, rz: a }));
  }
  return parts;
}

function coveredBridge(path, s) {
  const at = path.pointAt(s);
  const reach = WALL_HALF + 1.3, red = 0xa8321f, beam = 0xf3ead8;
  const parts = [];
  for (const side of [-1, 1]) {
    for (let z = -9; z <= 9; z += 4.5) parts.push(part(box(0.8, 9, 0.8), red, { x: side * reach, y: 4.4, z }));
    parts.push(part(box(0.5, 2.2, 19), red, { x: side * reach, y: 1.2 }));
    parts.push(part(box(reach * 1.2, 0.45, 21), 0x4a3028, { x: side * reach * 0.52, y: 11, rz: -side * 0.34 }));
  }
  for (const z of [-9.4, 9.4]) {
    parts.push(part(box(reach * 2 + 1, 1.5, 0.5), red, { y: 8.9, z }));
    parts.push(part(box(reach * 2 + 1, 0.35, 0.62), beam, { y: 8.1, z }));
  }
  return solid(parts, at.x, at.y, at.z, true, at.heading);
}

export function windmillWoods(path, terrain) {
  const group = new THREE.Group();
  const at = path.pointAt(path.samples[path.nearest(280, 20)].s, -36);
  const ground = terrain.heightAt(at.x, at.z);
  // The sails face back down the road that approaches it.
  const road = path.samples[at.index];
  group.add(solid(mill(at, ground), at.x, ground - 0.5, at.z, true, Math.atan2(road.x - at.x, road.z - at.z) - 0.35));
  group.add(coveredBridge(path, 105), coveredBridge(path, path.length * 0.6));
  const random = createRandom(61);
  for (let s = 20; s < path.length; s += 37) {
    const spot = path.pointAt(s, (random() < 0.5 ? -1 : 1) * (WALL_HALF + random.range(1.8, 4)));
    const bales = [part(cylinder(1, 1, 1.6, 10), 0xe9b93e, { y: 0.9, rz: Math.PI / 2 })];
    if (random() < 0.5) bales.push(part(cylinder(1, 1, 1.6, 10), 0xd9a52c, { x: 2, y: 0.9, rz: Math.PI / 2, ry: 0.6 }));
    group.add(solid(bales, spot.x, spot.y - 0.2, spot.z, true, spot.heading + random()));
  }
  return group;
}
