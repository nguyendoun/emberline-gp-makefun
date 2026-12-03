// Saltmirror Flats: a line of giant wind turbines, a moored airship and red buttes far off.

import * as THREE from 'three';
import { part, solid, box, cylinder, cone, ball } from '../track/shapes.js';
import { createRandom } from '../core/random.js';

function turbine(x, z, turn, spin) {
  const white = 0xf6f8fb;
  const parts = [
    part(cylinder(0.9, 2.2, 46, 8), white, { y: 23 }),
    part(box(2.6, 2.6, 5), white, { y: 46.5, z: 0.6 }),
    part(ball(1.3, 8, 6), 0xff5a1f, { y: 46.5, z: 3.4 }),
  ];
  for (let k = 0; k < 3; k++) {
    const a = spin + (k * Math.PI * 2) / 3;
    parts.push(part(cone(1.35, 23, 4), white, { x: -Math.sin(a) * 11.5, y: 46.5 + Math.cos(a) * 11.5, z: 3.2, rz: a, sz: 0.2 }));
    parts.push(part(box(0.9, 3, 0.4), 0xff5a1f, { x: -Math.sin(a) * 21, y: 46.5 + Math.cos(a) * 21, z: 3.2, rz: a }));
  }
  return solid(parts, x, 0, z, true, turn);
}

export function windTurbines(path, terrain) {
  const group = new THREE.Group();
  const random = createRandom(83);
  for (let i = 0; i < 40 && group.children.length < 14; i++) {
    const at = path.pointAt((path.length / 17) * i, (i % 3 ? -1 : 1) * random.range(34, 90));
    if (terrain.roadDistance(at.x, at.z) > 28) group.add(turbine(at.x, at.z, 1.9, random() * 2));
  }
  const ship = [
    part(ball(1, 16, 10), 0xff5a1f, { sx: 8, sy: 8, sz: 24 }),
    part(box(3, 2, 8), 0x1b2a4a, { y: -8.6 }),
    part(box(0.5, 13, 7), 0x1b2a4a, { z: -21 }),
    part(box(13, 0.5, 7), 0x1b2a4a, { z: -21 }),
  ];
  group.add(solid(ship, 120, 52, -40, false, 1.2));
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, reach = random.range(520, 640), r = random.range(30, 70), h = random.range(30, 75);
    group.add(solid([
      part(cylinder(r * 0.7, r, h, 7), 0xb0684a, { y: h / 2 }),
      part(cylinder(r * 0.5, r * 0.62, h * 0.4, 7), 0xd89468, { y: h * 1.18 }),
    ], Math.cos(a) * reach, -4, Math.sin(a) * reach, false));
  }
  return group;
}
