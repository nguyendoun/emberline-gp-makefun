import * as THREE from 'three';
import { WALL_HALF } from './path.js';
import { part, solid, mesh, stand, glow, box, cylinder } from './shapes.js';
import { signTexture, chequerTexture } from './textures.js';
import { createRandom } from '../core/random.js';

export function buildGantry(path, theme, trackName) {
	const reach = WALL_HALF + 1;
	const frame = [
		part(box(reach * 2 + 1, 0.4, 0.5), 0x2b303b, { y: 9.5 }),
		part(box(reach * 2 + 1, 0.4, 0.5), 0x2b303b, { y: 7.0 }),
		part(box(8.4, 1.5, 0.8), 0x15171d, { y: 6.2 }),
	];
	for (const side of [-1, 1]) {
		frame.push(part(box(0.9, 10, 0.9), 0x2b303b, { x: side * reach, y: 4.6 }), part(box(2.2, 0.6, 2.2), 0x4a505d, { x: side * reach, y: 0.1 }));
	}
	const group = new THREE.Group().add(solid(frame, 0, 0, 0));

	const banner = new THREE.MeshBasicMaterial({ map: signTexture(1024, 128, theme.banner, [[`★ ${trackName.toUpperCase()} — FINISH ★`, 70, '#ffffff']]) });
	const chequer = new THREE.MeshBasicMaterial({ map: chequerTexture(6, 5) });
	for (const facing of [Math.PI, 0]) {
		const z = facing ? -0.3 : 0.3;
		group.add(mesh(new THREE.PlaneGeometry(20, 2.5), banner, 0, 8.25, z, facing));
		for (const side of [-1, 1]) group.add(mesh(new THREE.PlaneGeometry(3, 2.5), chequer, side * 11.6, 8.25, z, facing));
	}

	const lamps = [0, 1, 2, 3, 4].map((i) => {
		const lamp = mesh(new THREE.SphereGeometry(0.52, 14, 10), glow(0x3a1010), 3.1 - i * 1.55, 6.2, -0.45);
		group.add(lamp);
		return lamp.material;
	});

	const start = path.samples[0];
	stand(group, start.x, start.y, start.z, start.heading);
	return {
		group,
		setLamps(red, green) {
			lamps.forEach((m, i) => m.color.set(green ? 0x39ff6a : i < red ? 0xff2418 : 0x3a1010));
		},
	};
}

const SPONSORS = [
	['GULLWING OIL', '#ffd23f', '#12233f'], ['NIMBUS TYRES', '#ffffff', '#d3322b'], ['KOBOLD BRAKES', '#0f1116', '#7ef0c0'],
	['TANGO FIZZ', '#ffffff', '#ff6a00'], ['VOLTHAUS', '#0b1020', '#f6e830'], ['MOSSBANK', '#ffffff', '#2f7d46'],
];
const CROWD = [0xff5d5d, 0xffd23f, 0x4fb6ff, 0xf6f6f6, 0x7ee06a, 0xff8ad0, 0xff9a3f];

export function buildGrandstand(path, terrain) {
	const random = createRandom(41);
	const at = path.pointAt(14, -(WALL_HALF + 8));
	const parts = [part(box(38, 0.35, 11), 0xd93b32, { y: 9.0, z: -4.6, rx: 0.1 })];
	for (let row = 0; row < 6; row++) {
		const z = -row * 1.6;
		parts.push(part(box(36, 0.7 + row * 0.9, 1.6), row % 2 ? 0xaab2c0 : 0x959dad, { y: (0.7 + row * 0.9) / 2 - 0.6, z }));
		for (let x = -17; x <= 17; x += 0.9) {
			if (random() < 0.18) continue;
			const y = row * 0.9 + 0.55 + random() * 0.12;
			parts.push(part(box(0.55, 0.75, 0.5), random.pick(CROWD), { x, y, z }), part(box(0.36, 0.36, 0.36), 0xe9bd95, { x, y: y + 0.55, z }));
		}
	}
	for (const x of [-18.2, -6, 6, 18.2]) parts.push(part(cylinder(0.18, 0.18, 9.4, 6), 0x3a4152, { x, y: 4.2, z: -9.2 }));
	const road = path.samples[at.index];
	const seats = solid(parts, at.x, at.y, at.z, true, Math.atan2(road.lx, road.lz));
	seats.receiveShadow = true;
	const group = new THREE.Group().add(seats);

	SPONSORS.forEach(([name, ink, back], i) => {
		const spot = path.pointAt(i < 3 ? 40 + i * 30 : path.length * (0.18 + (i - 3) * 0.27), WALL_HALF + 2.4);
		const face = new THREE.MeshBasicMaterial({ map: signTexture(512, 128, back, [[name, 66, ink]], ink), side: THREE.DoubleSide });
		const y = Math.max(spot.y, terrain.heightAt(spot.x, spot.z)) + 2.6;
		group.add(mesh(new THREE.PlaneGeometry(10, 2.5), face, spot.x, y, spot.z, spot.heading + Math.PI * 0.68));
	});
	return group;
}
