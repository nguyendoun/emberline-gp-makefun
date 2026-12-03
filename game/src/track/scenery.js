// Scatters each theme's trees, rocks and buildings over the terrain, instanced to stay fast.

import * as THREE from 'three';
import { WALL_HALF } from './path.js';
import { paintedMaterial } from './shapes.js';
import { palmTree, pineTree, mapleTree, deadTree, cactus, boulder, bush, house, sailboat, lampPost, flagPole } from './prop-models.js';
import { createRandom } from '../core/random.js';

const dummy = new THREE.Object3D();

const CHUNK = 170;

/** One instanced mesh per patch of land, so patches behind the camera are never drawn. */
function instances(group, geometry, places, castShadow = true) {
  const patches = new Map();
  for (const p of places) {
    const key = `${Math.floor(p.x / CHUNK)}:${Math.floor(p.z / CHUNK)}`;
    if (!patches.has(key)) patches.set(key, []);
    patches.get(key).push(p);
  }
  const material = paintedMaterial();
  for (const patch of patches.values()) {
    const mesh = new THREE.InstancedMesh(geometry, material, patch.length);
    patch.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, p.turn, 0);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.computeBoundingSphere();
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}

export function buildScenery(path, terrain, theme, track) {
  const kind = track.land, wet = track.weather === 'rain';
  const group = new THREE.Group();
  const random = createRandom(kind.charCodeAt(0) * 131 + 7);
  const taken = [];

  /** Random spots on dry land whose distance to the road lies in [near, far]. */
  function spots(count, near, far, { minScale = 0.8, maxScale = 1.25, room = 3, sink = 0.15, face = false } = {}) {
    const found = [];
    for (let tries = 0; tries < count * 40 && found.length < count; tries++) {
      const s = path.samples[Math.floor(random() * path.count)];
      const side = random() < 0.5 ? -1 : 1;
      const off = side * (WALL_HALF + near + random() * (far - near));
      const x = s.x + s.lx * off + random.range(-6, 6), z = s.z + s.lz * off + random.range(-6, 6);
      const d = terrain.roadDistance(x, z);
      if (d < WALL_HALF + near || d > WALL_HALF + far + 8) continue;
      const y = terrain.heightAt(x, z);
      if (theme.water !== null && y < 0.5) continue;
      if (taken.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < (t.room + room) ** 2)) continue;
      taken.push({ x, z, room });
      const turn = face ? Math.atan2(s.x - x, s.z - z) : random() * Math.PI * 2;
      found.push({ x, y: y - sink, z, turn, scale: random.range(minScale, maxScale) });
    }
    return found;
  }

  const flags = [];
  for (let k = -5; k <= 5; k++) {
    if (k === 0) continue;
    for (const side of [-1, 1]) {
      const at = path.pointAt(k * 11, side * (WALL_HALF + 1.6));
      flags.push({ x: at.x, y: at.y - 0.4, z: at.z, turn: at.heading, scale: 1 });
    }
  }
  instances(group, flagPole(0xffd23f), flags.filter((_, i) => i % 3 === 0));
  instances(group, flagPole(0xe8332c), flags.filter((_, i) => i % 3 === 1));
  instances(group, flagPole(0x1f8fff), flags.filter((_, i) => i % 3 === 2));

  if (kind === 'coast') {
    for (const [wallTint, roof] of [[0xfdf6e9, 0xd5603a], [0xffd9a8, 0x2f7fb5], [0xcfeee4, 0xb5453a]]) {
      instances(group, house(wallTint, roof, 0x3a6f9e), spots(11, 9, 30, { room: 6, face: true }));
    }
    instances(group, palmTree(), spots(wet ? 50 : 230, 1.8, 42, { maxScale: 1.4 }));
    instances(group, pineTree(false), spots(80, 9, 40, { maxScale: 1.4 }));
    instances(group, bush(0x3f9d4a), spots(260, 1.5, 36, { maxScale: 1.6 }), false);
    instances(group, bush(0xff7fb0), spots(60, 1.4, 22, { minScale: 0.5, maxScale: 0.9 }), false);
    instances(group, bush(0xffd84a), spots(60, 1.4, 22, { minScale: 0.45, maxScale: 0.8 }), false);
    instances(group, boulder(0xa59a86), spots(80, 3, 55, { maxScale: 2 }));
    const boats = [];
    for (let i = 0; i < 400 && boats.length < 16; i++) {
      const { x0, z0, width, depth } = terrain.area;
      const x = x0 + random() * width, z = z0 + random() * depth;
      if (terrain.roadDistance(x, z) > 135) boats.push({ x, y: -0.8, z, turn: random() * 6.3, scale: random.range(1.2, 2.2) });
    }
    instances(group, sailboat(), boats, false);
  } else if (kind === 'canyon') {
    instances(group, cactus(), spots(130, 2, 42, { maxScale: 1.5 }));
    instances(group, boulder(0xb4552d), spots(170, 1.6, 40, { maxScale: 2.3 }));
    instances(group, bush(0x9a8a45), spots(190, 1.4, 34), false);
    instances(group, house(0xc9905a, 0x7a3b26, 0xffd27a), spots(6, 8, 18, { room: 6, face: true }));
  } else if (kind === 'forest') {
    for (const leaf of [0xe2561f, 0xf2a51c, 0xb8331f, 0xd9c22a]) {
      instances(group, mapleTree(leaf), spots(120, 1.8, 55, { maxScale: 1.55, room: 2.2 }));
    }
    instances(group, pineTree(false), spots(90, 8, 70, { maxScale: 1.7 }));
    instances(group, bush(0xc9621c), spots(200, 1.4, 30), false);
    instances(group, boulder(0x8a7a62), spots(60, 1.6, 36, { maxScale: 1.7 }));
    instances(group, house(0xb4442c, 0x4a3a34, 0xffe29a), spots(9, 8, 26, { room: 6, face: true }));
  } else if (kind === 'volcano') {
    instances(group, boulder(0x2c222a), spots(260, 1.6, 55, { maxScale: 2.6 }));
    instances(group, deadTree(), spots(130, 2, 44, { maxScale: 1.5 }));
    instances(group, bush(0x6a4038), spots(130, 1.4, 30), false);
  } else if (kind === 'salt') {
    instances(group, boulder(0xc9cdd6), spots(70, 2, 60, { minScale: 0.4, maxScale: 1.2 }), false);
    instances(group, boulder(0xb0684a), spots(26, 8, 70, { maxScale: 2.2 }));
    instances(group, flagPole(0xff5a1f), spots(60, 1.6, 4, { room: 8 }), false);
  } else if (kind === 'city') {
    instances(group, palmTree(), spots(46, 1.8, 6, { minScale: 0.9, maxScale: 1.1, room: 7 }));
    instances(group, bush(0x2e7d6a), spots(120, 1.4, 8), false);
  } else {
    instances(group, pineTree(true), spots(520, 2, 62, { minScale: 0.8, maxScale: 1.7, room: 1.8 }));
    instances(group, pineTree(false), spots(120, 3, 70, { maxScale: 1.5, room: 1.8 }));
    instances(group, boulder(0x7d8bab), spots(80, 1.6, 30, { maxScale: 1.8 }));
    const cabins = spots(16, 6, 20, { room: 6, face: true });
    instances(group, house(0x7a4e33, 0xeaf2ff, 0x22150c), cabins);
    // Lit windows: unlit panes set just proud of the cabin walls so they glow in the dark.
    const pane = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.95, 0.9), new THREE.MeshBasicMaterial({ color: 0xffc65c }), cabins.length * 2);
    cabins.forEach((c, i) => {
      [-1.9, 1.9].forEach((x, k) => {
        dummy.position.set(x, 2.0, 2.41).multiplyScalar(c.scale).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.turn);
        dummy.position.add(new THREE.Vector3(c.x, c.y, c.z));
        dummy.rotation.set(0, c.turn, 0);
        dummy.scale.setScalar(c.scale);
        dummy.updateMatrix();
        pane.setMatrixAt(i * 2 + k, dummy.matrix);
      });
    });
    group.add(pane);
  }
  if (track.night) group.add(buildLamps(path));
  return group;
}

/** Street lamps along a night track, each with a warm pool of light painted under it. */
function buildLamps(path) {
  const group = new THREE.Group();
  const posts = [];
  for (let s = 20; s < path.length; s += 46) {
    const side = Math.floor(s / 46) % 2 ? 1 : -1;
    const at = path.pointAt(s, side * (WALL_HALF + 1.2));
    // The lamp arm reaches along local +x, turned to point back over the road.
    posts.push({ x: at.x, y: at.y - 0.3, z: at.z, turn: at.heading + (side > 0 ? 0 : Math.PI), scale: 1.1 });
  }
  instances(group, lampPost(), posts, false);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const g = canvas.getContext('2d');
  const fade = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  fade.addColorStop(0, 'rgba(255,205,120,0.55)');
  fade.addColorStop(1, 'rgba(255,190,100,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  const pool = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const glowBall = new THREE.MeshBasicMaterial({ color: 0xffe3a0 });
  for (let s = 20; s < path.length; s += 46) {
    const side = Math.floor(s / 46) % 2 ? 1 : -1;
    const at = path.pointAt(s, side * 7);
    const light = new THREE.Mesh(new THREE.PlaneGeometry(17, 17), pool);
    light.rotation.x = -Math.PI / 2;
    light.position.set(at.x, at.y + 0.16, at.z);
    group.add(light);
    const head = path.pointAt(s, side * (WALL_HALF - 0.25));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), glowBall);
    bulb.position.set(head.x, head.y + 6.0, head.z);
    group.add(bulb);
  }
  return group;
}
