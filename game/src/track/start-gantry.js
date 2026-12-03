// The start and finish: a gantry with five start lamps and a banner, a grandstand full of
// spectators, and sponsor boards of made-up firms along the main straight.

import * as THREE from 'three';
import { WALL_HALF } from './path.js';
import { part, weld, paintedMaterial, box, cylinder } from './shapes.js';
import { signTexture, chequerTexture } from './textures.js';
import { createRandom } from '../core/random.js';

export function buildGantry(path, theme, trackName) {
  const group = new THREE.Group();
  const reach = WALL_HALF + 1;
  const frame = [];
  for (const side of [-1, 1]) {
    frame.push(part(box(0.9, 10, 0.9), 0x2b303b, { x: side * reach, y: 4.6 }));
    frame.push(part(box(2.2, 0.6, 2.2), 0x4a505d, { x: side * reach, y: 0.1 }));
  }
  frame.push(part(box(reach * 2 + 1, 0.4, 0.5), 0x2b303b, { y: 9.5 }));
  frame.push(part(box(reach * 2 + 1, 0.4, 0.5), 0x2b303b, { y: 7.0 }));
  frame.push(part(box(8.4, 1.5, 0.8), 0x15171d, { y: 6.2 }));
  const steel = new THREE.Mesh(weld(frame), paintedMaterial());
  steel.castShadow = true;
  group.add(steel);

  const banner = signTexture(1024, 128, theme.banner, [[`★ ${trackName.toUpperCase()}  ·  FINISH ★`, 70, '#ffffff']]);
  const chequer = chequerTexture(6, 5);
  for (const facing of [Math.PI, 0]) {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(20, 2.5), new THREE.MeshBasicMaterial({ map: banner }));
    face.position.set(0, 8.25, facing ? -0.3 : 0.3);
    face.rotation.y = facing;
    group.add(face);
    for (const side of [-1, 1]) {
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.5), new THREE.MeshBasicMaterial({ map: chequer }));
      flag.position.set(side * 11.6, 8.25, face.position.z);
      flag.rotation.y = facing;
      group.add(flag);
    }
  }

  const lamps = [];
  for (let i = 0; i < 5; i++) {
    const material = new THREE.MeshBasicMaterial({ color: 0x3a1010, toneMapped: false });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 10), material);
    lamp.position.set(3.1 - i * 1.55, 6.2, -0.45);
    group.add(lamp);
    lamps.push(material);
  }

  const start = path.samples[0];
  group.position.set(start.x, start.y, start.z);
  group.rotation.y = start.heading;

  return {
    group,
    /** red: how many lamps burn red; green turns them all green. */
    setLamps(red, green) {
      lamps.forEach((m, i) => m.color.set(green ? 0x39ff6a : i < red ? 0xff2418 : 0x3a1010));
    },
  };
}

const SPONSORS = [
  ['GULLWING OIL', '#ffd23f', '#12233f'], ['NIMBUS TYRES', '#ffffff', '#d3322b'], ['KOBOLD BRAKES', '#0f1116', '#7ef0c0'],
  ['TANGO FIZZ', '#ffffff', '#ff6a00'], ['VOLTHAUS', '#0b1020', '#f6e830'], ['MOSSBANK', '#ffffff', '#2f7d46'],
];

export function buildGrandstand(path, terrain) {
  const group = new THREE.Group();
  const random = createRandom(41);
  const crowd = [0xff5d5d, 0xffd23f, 0x4fb6ff, 0xf6f6f6, 0x7ee06a, 0xff8ad0, 0xff9a3f];
  const at = path.pointAt(14, -(WALL_HALF + 8));
  const parts = [];
  for (let row = 0; row < 6; row++) {
    parts.push(part(box(36, 0.7 + row * 0.9, 1.6), row % 2 ? 0xaab2c0 : 0x959dad, { y: (0.7 + row * 0.9) / 2 - 0.6, z: -row * 1.6 }));
    for (let seat = -17; seat <= 17; seat += 0.9) {
      if (random() < 0.18) continue;
      const y = row * 0.9 + 0.55 + random() * 0.12;
      parts.push(part(box(0.55, 0.75, 0.5), random.pick(crowd), { x: seat, y, z: -row * 1.6 }));
      parts.push(part(box(0.36, 0.36, 0.36), 0xe9bd95, { x: seat, y: y + 0.55, z: -row * 1.6 }));
    }
  }
  for (const x of [-18.2, -6, 6, 18.2]) parts.push(part(cylinder(0.18, 0.18, 9.4, 6), 0x3a4152, { x, y: 4.2, z: -9.2 }));
  parts.push(part(box(38, 0.35, 11), 0xd93b32, { y: 9.0, z: -4.6, rx: 0.1 }));
  const stand = new THREE.Mesh(weld(parts), paintedMaterial());
  stand.position.set(at.x, at.y, at.z);
  // Local +z faces the road from the right-hand side.
  stand.rotation.y = Math.atan2(path.samples[at.index].lx, path.samples[at.index].lz);
  stand.castShadow = true;
  stand.receiveShadow = true;
  group.add(stand);

  SPONSORS.forEach(([name, ink, back], i) => {
    const s = i < 3 ? 40 + i * 30 : path.length * (0.18 + (i - 3) * 0.27);
    const spot = path.pointAt(s, WALL_HALF + 2.4);
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 2.5),
      new THREE.MeshBasicMaterial({ map: signTexture(512, 128, back, [[name, 66, ink]], ink), side: THREE.DoubleSide }),
    );
    const y = Math.max(spot.y, terrain.heightAt(spot.x, spot.z));
    board.position.set(spot.x, y + 2.6, spot.z);
    board.rotation.y = spot.heading + Math.PI * 0.68;
    group.add(board);
  });
  return group;
}
