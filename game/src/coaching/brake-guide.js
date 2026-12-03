// The racing line as road arrows: blue for flat out, red for braking zones, yellow for slow.

import * as THREE from 'three';
import { createCoach } from './corner-advice.js';
import { quadSheet } from '../track/shapes.js';

const LIFT = 0.135;

export function createBrakeGuide(race) {
	const { path } = race;
	const { profile, line } = createCoach(race);
	const sheet = quadSheet();
	const point = (i, off) => {
		const c = path.samples[path.wrap(i)], side = line[path.wrap(i)] + off;
		return [c.x + c.lx * side, c.y + LIFT, c.z + c.lz * side];
	};
	for (let i = 0; i < path.count; i += 3) {
		const braking = profile[path.wrap(i + 2)] < profile[i] - 0.5;
		const slow = profile[i] < race.player.spec.top * 0.62;
		const tint = braking ? 0xff2a1f : slow ? 0xffc21a : 0x2fd6ff;
		const half = braking ? 0.85 : 0.45, tip = i + (braking ? 2 : 1);
		sheet.add(point(i, half), point(i, half * 0.35), point(tip, 0.18), point(tip, -0.18), tint);
		sheet.add(point(i, -half * 0.35), point(i, -half), point(tip, 0.18), point(tip, -0.18), tint);
	}
	return new THREE.Mesh(sheet.build(), new THREE.MeshBasicMaterial({
		vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3,
	}));
}
