// Neon Docklands: towers with lit windows, glowing hoops over the road and signs of made-up bars.

import * as THREE from 'three';
import { WALL_HALF } from '../track/path.js';
import { signTexture, windowTexture } from '../track/textures.js';
import { createRandom } from '../core/random.js';

const GLOW = [0xff2fa0, 0x22dcff, 0xffd23f, 0x9d6bff];
const SIGNS = [['MOTH & LANTERN', '#ff4fb4'], ['NOODLE ORBIT', '#3fe6ff'], ['PALE FOX HOTEL', '#ffd23f'], ['KILOWATT ARCADE', '#8dffb0'], ['SEVEN KOI', '#ff8a3a']];

export function neonTowers(path, terrain) {
  const group = new THREE.Group();
  const random = createRandom(51);
  const glow = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const facades = [['#ffd98a', '#ff9ad5'], ['#8fe9ff', '#ffffff'], ['#ffb067', '#fff0b8']]
    .map((tints, i) => new THREE.MeshBasicMaterial({ map: windowTexture(i, tints) }));

  const placed = [];
  const { x0, z0, width, depth } = terrain.area;
  for (let tries = 0; tries < 5000 && placed.length < 150; tries++) {
    const x = x0 + 150 + random() * (width - 300), z = z0 + 150 + random() * (depth - 300);
    const off = terrain.roadDistance(x, z);
    const w = random.range(9, 17);
    if (off < WALL_HALF + w * 0.8 || off > 95 || placed.some((p) => Math.hypot(p[0] - x, p[1] - z) < (p[2] + w) * 0.75)) continue;
    placed.push([x, z, w]);
    const h = random.range(12, off < 32 ? 30 : 64);
    const geometry = new THREE.BoxGeometry(w, h, w);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / 14), uv.getY(i) * (h / 28));
    const tower = new THREE.Mesh(geometry, random.pick(facades));
    tower.position.set(x, h / 2, z);
    group.add(tower);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.5, w + 0.4), glow(random.pick(GLOW)));
    trim.position.set(x, h, z);
    group.add(trim);
  }

  // Hoops of light arching over two stretches of the lap.
  const hoop = new THREE.TorusGeometry(WALL_HALF + 1, 0.28, 6, 40, Math.PI);
  for (const [from, tint] of [[62, 0], [path.length * 0.55, 1]]) {
    for (let k = 0; k < 6; k++) {
      const at = path.pointAt(from + k * 13);
      const ring = new THREE.Mesh(hoop, glow(GLOW[(tint + k) % 2]));
      ring.position.set(at.x, at.y, at.z);
      ring.rotation.y = at.heading;
      ring.scale.y = 0.82;
      group.add(ring);
    }
  }

  for (let i = 0; i < 14; i++) {
    const [name, ink] = SIGNS[i % SIGNS.length];
    const side = i % 2 ? 1 : -1;
    const at = path.pointAt(35 + (path.length / 14) * i, side * (WALL_HALF + 2.6));
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 2.3),
      new THREE.MeshBasicMaterial({ map: signTexture(512, 128, '#120824', [[name, 62, ink]], ink), side: THREE.DoubleSide, toneMapped: false }),
    );
    board.position.set(at.x, at.y + 3.4 + random() * 2, at.z);
    board.rotation.y = at.heading + Math.PI - side * 0.8;
    group.add(board);
  }
  return group;
}
