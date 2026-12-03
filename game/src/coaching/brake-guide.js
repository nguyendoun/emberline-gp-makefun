// The racing line painted on the road as arrows: blue where the car can stay flat, red through
// every braking zone and yellow round the slow part of a corner.

import * as THREE from 'three';
import { createCoach } from './corner-advice.js';
import { quadSheet } from '../track/shapes.js';

export function createBrakeGuide(race) {
  const { path } = race;
  const { profile, line } = createCoach(race);
  const sheet = quadSheet();
  const point = (i, off, lift) => {
    const c = path.samples[path.wrap(i)];
    const side = line[path.wrap(i)] + off;
    return [c.x + c.lx * side, c.y + lift, c.z + c.lz * side];
  };
  for (let i = 0; i < path.count; i += 3) {
    const braking = profile[path.wrap(i + 2)] < profile[i] - 0.5;
    const slow = profile[i] < race.player.spec.top * 0.62;
    const tint = braking ? 0xff2a1f : slow ? 0xffc21a : 0x2fd6ff;
    const half = braking ? 0.85 : 0.45, long = braking ? 2 : 1;
    // Two slanted halves make an arrowhead pointing down the road.
    sheet.add(point(i, half, 0.135), point(i, half * 0.35, 0.135), point(i + long, 0.18, 0.135), point(i + long, -0.18, 0.135), tint);
    sheet.add(point(i, -half * 0.35, 0.135), point(i, -half, 0.135), point(i + long, 0.18, 0.135), point(i + long, -0.18, 0.135), tint);
  }
  const mesh = new THREE.Mesh(sheet.build(), new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3,
  }));
  return { mesh };
}
