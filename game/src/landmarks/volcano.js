// Cinder Crater: a smoking volcano with lava running down it, lava pools and basalt spikes.

import * as THREE from 'three';
import { WALL_HALF } from '../track/path.js';
import { part, solid, cylinder, cone } from '../track/shapes.js';
import { puffTexture } from '../track/textures.js';
import { createRandom } from '../core/random.js';

export function volcano(path, terrain) {
  const group = new THREE.Group();
  const random = createRandom(71);
  const lava = new THREE.MeshBasicMaterial({ color: 0xff6a12, toneMapped: false, fog: false });
  // Ahead of the start straight, so it fills the horizon off the grid.
  const x = path.bounds.maxX + 190, z = path.bounds.minZ - 40;
  group.add(solid([
    part(cylinder(34, 170, 150, 11), 0x2a1e26, { y: 70 }),
    part(cylinder(33, 62, 36, 11), 0x1c141c, { y: 128 }),
  ], x, -8, z, false));
  const mouth = new THREE.Mesh(new THREE.CylinderGeometry(33, 34, 4, 11), lava);
  mouth.position.set(x, 139, z);
  group.add(mouth);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, len = random.range(60, 125);
    const stream = new THREE.Mesh(new THREE.BoxGeometry(random.range(3, 7), len * 1.28, 1.5), lava);
    const down = len / 150, radius = 35 + 136 * down * 0.5;
    stream.position.set(x + Math.sin(a) * radius, 137 - len / 2, z + Math.cos(a) * radius);
    stream.rotation.order = 'YXZ';
    stream.rotation.set(-0.74, a, 0);
    group.add(stream);
  }
  const puff = puffTexture();
  for (let i = 0; i < 16; i++) {
    const cloud = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: i < 3 ? 0xff8a40 : 0x4a3440, transparent: true, opacity: 0.8, depthWrite: false, fog: false }));
    cloud.position.set(x - i * 9 + random.range(-12, 12), 150 + i * 11, z + random.range(-14, 14));
    cloud.scale.setScalar(36 + i * 6);
    group.add(cloud);
  }

  const pool = new THREE.CircleGeometry(1, 12);
  pool.rotateX(-Math.PI / 2);
  for (let s = 15; s < path.length; s += 27) {
    const side = random() < 0.5 ? -1 : 1;
    const at = path.pointAt(s, side * (WALL_HALF + random.range(7, 15)));
    if (terrain.roadDistance(at.x, at.z) < WALL_HALF + 6) continue;
    const y = terrain.heightAt(at.x, at.z);
    const molten = new THREE.Mesh(pool, lava);
    molten.position.set(at.x, y + 0.5, at.z);
    molten.scale.set(random.range(2.5, 6), 1, random.range(2.5, 6));
    group.add(molten);
    const spikes = [0, 1, 2, 3].map(() => part(cone(random.range(0.8, 1.8), random.range(4, 11), 5), 0x241a24, { x: random.range(-6, 6), y: 2, z: random.range(-6, 6), rz: random.range(-0.2, 0.2) }));
    group.add(solid(spikes, at.x, y, at.z));
  }
  return group;
}
