// The big shapes that make each circuit memorable. The lighthouse, the stone arches and balloons
// and the snowy peaks are built here; the other circuits bring their own from ../landmarks/.

import * as THREE from 'three';
import { WALL_HALF } from './path.js';
import { part, solid, box, cylinder, cone, ball, rock } from './shapes.js';
import { createRandom } from '../core/random.js';
import { harbourCranes } from '../landmarks/harbour-cranes.js';
import { neonTowers } from '../landmarks/neon-towers.js';
import { windmillWoods } from '../landmarks/windmill.js';
import { volcano } from '../landmarks/volcano.js';
import { windTurbines } from '../landmarks/wind-turbines.js';

/** A free spot beside the road at distance s, `lateral` metres to the left. */
const beside = (path, terrain, s, lateral) => {
  const at = path.pointAt(s, lateral);
  return { ...at, ground: terrain.heightAt(at.x, at.z) };
};

function lighthouse(path, terrain) {
  const group = new THREE.Group();
  // Stands outside the headland hairpin, the tallest thing on the island.
  const at = path.pointAt(path.samples[path.nearest(265, 205)].s, -34);
  const base = Math.max(2, terrain.heightAt(at.x, at.z));
  const parts = [part(cylinder(11, 15, 8, 9), 0x8f8574, { y: -2 })];
  for (let i = 0; i < 6; i++) {
    parts.push(part(cylinder(5.2 - (i + 1) * 0.42, 5.2 - i * 0.42, 6, 14), i % 2 ? 0xfaf7f0 : 0xe0342b, { y: 5 + i * 6 }));
  }
  parts.push(part(cylinder(3.9, 3.9, 0.7, 14), 0x25303f, { y: 38.2 }));
  parts.push(part(cone(3.4, 3.4, 14), 0xe0342b, { y: 44.6 }));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    parts.push(part(box(0.28, 4.2, 0.28), 0x25303f, { x: Math.cos(a) * 2.5, y: 40.8, z: Math.sin(a) * 2.5 }));
  }
  group.add(solid(parts, at.x, base, at.z));
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 3.6, 12), new THREE.MeshBasicMaterial({ color: 0xfff1a8 }));
  lamp.position.set(at.x, base + 40.7, at.z);
  group.add(lamp);
  return group;
}

function stoneArch(path, s) {
  const at = path.pointAt(s);
  const reds = [0xa84527, 0xbf5730, 0x93391f, 0xca6a3a];
  const random = createRandom(5);
  const parts = [];
  const span = WALL_HALF + 4;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      parts.push(part(rock(4.4 - i * 0.25), reds[i % 4], { x: side * (span + 1.5 - i * 0.35), y: i * 3.4, ry: random() * 3, sy: 0.8 }));
    }
  }
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI;
    parts.push(part(rock(3.3 + random() * 0.8), reds[i % 4], { x: Math.cos(a) * span, y: 13.2 + Math.sin(a) * 5.4, ry: random() * 3, rz: random() }));
  }
  const arch = solid(parts, at.x, at.y, at.z);
  arch.rotation.y = at.heading;
  return arch;
}

function balloon(x, y, z, a, b) {
  const parts = [];
  for (let i = 0; i < 12; i++) {
    parts.push(part(new THREE.SphereGeometry(7, 3, 10, (i / 12) * Math.PI * 2, Math.PI / 6), i % 2 ? a : b, { sy: 1.15 }));
  }
  parts.push(part(cylinder(2.6, 1.2, 3, 12), a, { y: -8.4 }));
  parts.push(part(box(2.4, 1.8, 2.4), 0x6b4423, { y: -12.4 }));
  return solid(parts, x, y, z, false);
}

function canyonLandmarks(path, terrain) {
  const group = new THREE.Group();
  group.add(stoneArch(path, 128));
  group.add(stoneArch(path, path.length * 0.63));
  const random = createRandom(11);
  const bands = [0x9c3d22, 0xc4623a, 0xa8472a, 0xd97e4a];
  const { x0, z0, width, depth } = terrain.area;
  for (let n = 0, tries = 0; n < 26 && tries < 900; tries++) {
    const x = x0 + random() * width, z = z0 + random() * depth;
    if (terrain.roadDistance(x, z) < 70) continue;
    n++;
    const r = random.range(9, 22), parts = [];
    let y = 0;
    for (let i = 0; i < 4; i++) {
      const h = random.range(6, 11);
      parts.push(part(cylinder(r * (0.86 - i * 0.12), r * (0.98 - i * 0.12), h, 7), bands[(i + n) % 4], { y: y + h / 2, ry: random() }));
      y += h;
    }
    group.add(solid(parts, x, terrain.heightAt(x, z) - 3, z, false));
  }
  [[150, 62, 40, 0xffd23f, 0x2fb5a8], [-60, 80, -10, 0xff5d73, 0xfff1d0], [-250, 55, -200, 0x7b5cff, 0xffa23f]]
    .forEach(([x, y, z, a, b]) => group.add(balloon(x, y, z, a, b)));
  return group;
}

function snowLandmarks(path, terrain) {
  const group = new THREE.Group();
  const random = createRandom(23);
  const cx = (path.bounds.minX + path.bounds.maxX) / 2, cz = (path.bounds.minZ + path.bounds.maxZ) / 2;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + random() * 0.2;
    const reach = random.range(430, 540), r = random.range(75, 125), h = random.range(90, 185);
    const turn = random() * 3;
    group.add(solid([
      part(cone(r, h, 7), 0x41558a, { y: h / 2, ry: turn }),
      part(cone(r * 0.43, h * 0.43, 7), 0xe6efff, { y: h * 0.787, ry: turn }),
    ], cx + Math.cos(a) * reach, -8, cz + Math.sin(a) * reach, false));
  }
  // A giant ice crystal cluster by the top switchback, lit from within.
  const at = beside(path, terrain, path.samples[path.nearest(250, 150)].s, -30);
  const glass = new THREE.MeshBasicMaterial({ color: 0x74f2ff, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 9; i++) {
    const shard = new THREE.Mesh(new THREE.ConeGeometry(random.range(1.2, 3), random.range(9, 24), 5), glass);
    shard.position.set(at.x + random.range(-8, 8), at.ground + 4, at.z + random.range(-8, 8));
    shard.rotation.set(random.range(-0.45, 0.45), 0, random.range(-0.45, 0.45));
    group.add(shard);
  }
  group.add(solid([part(ball(1, 8, 6), 0xdfe9ff)], at.x, at.ground, at.z, false));
  return group;
}

const BUILDERS = {
  lighthouse, redrock: canyonLandmarks, frostpine: snowLandmarks,
  stormbreak: harbourCranes, neon: neonTowers, amberwood: windmillWoods, cinder: volcano, saltmirror: windTurbines,
};

export const buildLandmarks = (path, terrain, track) => BUILDERS[track.id](path, terrain);
