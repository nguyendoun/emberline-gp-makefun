// Lays the circuit down: tarmac, shoulders, kerbs on the bends, barriers, the chequered line,
// grid boxes and the corner warnings that tell a driver to brake early.

import * as THREE from 'three';
import { ROAD_HALF, WALL_HALF, findCorners } from './path.js';
import { quadSheet, part, weld, paintedMaterial, box } from './shapes.js';
import { asphaltTexture, chequerTexture, chevronTexture, signTexture } from './textures.js';
import { FIELD, gridSlot } from '../race/race-session.js';
import { wetTarmac, addPuddles } from '../weather/wet-road.js';

/** A strip following the road between two lateral offsets, over samples [from, to). */
function strip(sheet, path, inner, outer, lift, colourAt, from = 0, to = path.count) {
  const edge = (i, lateral, up) => {
    const c = path.samples[path.wrap(i)];
    return [c.x + c.lx * lateral, c.y + up, c.z + c.lz * lateral];
  };
  for (let i = from; i < to; i++) {
    const v0 = (i * path.step) / 14, v1 = ((i + 1) * path.step) / 14;
    sheet.add(edge(i, outer, lift), edge(i, inner, lift), edge(i + 1, outer, lift), edge(i + 1, inner, lift), colourAt(i), v0, v1);
  }
}

function wall(sheet, path, lateral, colours) {
  const point = (i, side, up) => {
    const c = path.samples[path.wrap(i)];
    return [c.x + c.lx * side, c.y + up, c.z + c.lz * side];
  };
  const out = lateral + Math.sign(lateral) * 0.55;
  for (let i = 0; i < path.count; i++) {
    const tint = colours[Math.floor(i / 3) % 2];
    sheet.add(point(i, lateral, -0.3), point(i, lateral, 0.95), point(i + 1, lateral, -0.3), point(i + 1, lateral, 0.95), tint);
    sheet.add(point(i, lateral, 0.95), point(i, out, 0.95), point(i + 1, lateral, 0.95), point(i + 1, out, 0.95), tint);
  }
}

function signBoard(texture, width, height, at, heading) {
  const group = new THREE.Group();
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, side: THREE.FrontSide }),
  );
  face.position.y = 1.55 + height / 2;
  const legs = new THREE.Mesh(weld([
    part(box(0.18, 1.8, 0.18), 0x3a3d45, { x: -width * 0.38, y: 0.8, z: -0.12 }),
    part(box(0.18, 1.8, 0.18), 0x3a3d45, { x: width * 0.38, y: 0.8, z: -0.12 }),
    part(box(width + 0.2, height + 0.2, 0.14), 0x22242a, { y: 1.55 + height / 2, z: -0.09 }),
  ]), paintedMaterial());
  group.add(face, legs);
  group.position.set(at.x, at.y, at.z);
  group.rotation.y = heading + Math.PI;
  return group;
}

export function buildRoad(path, theme, wet) {
  const group = new THREE.Group();

  const asphalt = quadSheet();
  strip(asphalt, path, -ROAD_HALF, ROAD_HALF, 0.06, () => 0xffffff);
  const map = asphaltTexture(theme.asphalt);
  const tarmac = new THREE.Mesh(asphalt.build(), wet ? wetTarmac(map) : new THREE.MeshLambertMaterial({ map }));
  tarmac.receiveShadow = true;
  group.add(tarmac);
  if (wet) addPuddles(group, path);

  const paint = quadSheet();
  const verge = (i) => (Math.floor(i / 4) % 2 ? theme.shoulder : new THREE.Color(theme.shoulder).multiplyScalar(0.93).getHex());
  strip(paint, path, ROAD_HALF, WALL_HALF + 0.6, 0.02, verge);
  strip(paint, path, -WALL_HALF - 0.6, -ROAD_HALF, 0.02, verge);
  for (let i = 0; i < path.count; i++) {
    const bend = path.samples[i].curve;
    if (Math.abs(bend) < 0.011) continue;
    const tint = () => theme.kerb[Math.floor(i / 2) % 2];
    // A narrow kerb on both sides of a bend, a wide one on the inside where cars cut it.
    const inside = Math.sign(bend);
    const wide = [ROAD_HALF - 0.35, ROAD_HALF + 1.5], narrow = [ROAD_HALF - 0.1, ROAD_HALF + 0.8];
    const [a, b] = inside > 0 ? wide : narrow;
    const [c, d] = inside < 0 ? wide : narrow;
    strip(paint, path, a, b, 0.11, tint, i, i + 1);
    strip(paint, path, -d, -c, 0.11, tint, i, i + 1);
  }
  // Painted grid brackets behind the line.
  for (let slot = 0; slot < FIELD; slot++) {
    const [back, lateral] = gridSlot(slot);
    const i = Math.floor((path.length + back) / path.step);
    strip(paint, path, lateral - 1.7, lateral + 1.7, 0.09, () => 0xf4f6f8, i + 1, i + 2);
    strip(paint, path, lateral - 1.7, lateral - 1.45, 0.09, () => 0xf4f6f8, i - 1, i + 1);
    strip(paint, path, lateral + 1.45, lateral + 1.7, 0.09, () => 0xf4f6f8, i - 1, i + 1);
  }
  const paintMesh = new THREE.Mesh(paint.build(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  paintMesh.receiveShadow = true;
  group.add(paintMesh);

  const barrier = quadSheet();
  wall(barrier, path, WALL_HALF, theme.wall);
  wall(barrier, path, -WALL_HALF, theme.wall);
  const barrierMesh = new THREE.Mesh(barrier.build(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  barrierMesh.castShadow = true;
  barrierMesh.receiveShadow = true;
  group.add(barrierMesh);

  // The chequered start and finish line.
  const start = path.samples[0];
  const line = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_HALF * 2, 4), new THREE.MeshLambertMaterial({ map: chequerTexture(16, 4) }));
  line.rotation.set(-Math.PI / 2, start.heading, 0, 'YXZ');
  line.position.set(start.x, start.y + 0.1, start.z);
  line.receiveShadow = true;
  group.add(line);

  const arrows = { 1: chevronTexture(true), [-1]: chevronTexture(false) };
  const boards = [100, 50].map((m) => signTexture(128, 128, '#ffffff', [[String(m), 70, '#c8161d']], '#c8161d'));
  for (const corner of findCorners(path)) {
    const outside = -corner.side * (WALL_HALF + 1.4);
    for (let i = corner.start; i <= corner.end; i += 6) {
      const s = path.samples[path.wrap(i)];
      group.add(signBoard(arrows[corner.side], 3.4, 1.5, path.pointAt(s.s, outside), s.heading - corner.side * 0.55));
    }
    if (corner.radius > 40) continue;
    [100, 50].forEach((metres, k) => {
      const s = path.samples[corner.start].s - metres;
      const at = path.pointAt(s, outside);
      group.add(signBoard(boards[k], 1.7, 1.7, at, at.heading));
    });
  }
  return group;
}
