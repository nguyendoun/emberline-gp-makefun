// A rain-soaked road: glossy tarmac that mirrors the sky, and standing puddles along it.

import * as THREE from 'three';
import { createRandom } from '../core/random.js';

export const wetTarmac = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.2, metalness: 0.45, envMapIntensity: 1.25 });

export function addPuddles(group, path) {
  const random = createRandom(63);
  const water = new THREE.MeshStandardMaterial({ color: 0x8ea4bd, roughness: 0.04, metalness: 0.85, transparent: true, opacity: 0.55, depthWrite: false });
  const disc = new THREE.CircleGeometry(1, 14);
  disc.rotateX(-Math.PI / 2);
  for (let s = 12; s < path.length; s += random.range(9, 22)) {
    const at = path.pointAt(s, random.range(-6, 6));
    const puddle = new THREE.Mesh(disc, water);
    puddle.position.set(at.x, at.y + 0.085, at.z);
    puddle.rotation.y = at.heading + random.range(-0.2, 0.2);
    puddle.scale.set(random.range(0.7, 2), 1, random.range(1.8, 4.5));
    group.add(puddle);
  }
}
