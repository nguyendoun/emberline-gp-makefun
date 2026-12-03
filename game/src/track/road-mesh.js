import * as THREE from 'three';
import { ROAD_HALF, WALL_HALF, findCorners } from './path.js';
import { quadSheet, part, weld, paintedMaterial, box, mesh, stand } from './shapes.js';
import { asphaltTexture, chequerTexture, chevronTexture, signTexture } from './textures.js';
import { FIELD, gridSlot } from '../race/race-session.js';
import { wetTarmac, addPuddles } from '../weather/wet-road.js';

const edge = (path, i, lateral, up) => {
	const c = path.samples[path.wrap(i)];
	return [c.x + c.lx * lateral, c.y + up, c.z + c.lz * lateral];
};

function strip(sheet, path, inner, outer, lift, tint, from = 0, to = path.count) {
	for (let i = from; i < to; i++) {
		sheet.add(edge(path, i, outer, lift), edge(path, i, inner, lift), edge(path, i + 1, outer, lift), edge(path, i + 1, inner, lift),
			typeof tint === 'function' ? tint(i) : tint, (i * path.step) / 14, ((i + 1) * path.step) / 14);
	}
}

function wall(sheet, path, lateral, colours) {
	const out = lateral + Math.sign(lateral) * 0.55;
	for (let i = 0; i < path.count; i++) {
		const tint = colours[Math.floor(i / 3) % 2];
		sheet.add(edge(path, i, lateral, -0.3), edge(path, i, lateral, 0.95), edge(path, i + 1, lateral, -0.3), edge(path, i + 1, lateral, 0.95), tint);
		sheet.add(edge(path, i, lateral, 0.95), edge(path, i, out, 0.95), edge(path, i + 1, lateral, 0.95), edge(path, i + 1, out, 0.95), tint);
	}
}

function signBoard(texture, width, height, at, heading) {
	const face = mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }), 0, 1.55 + height / 2);
	const legs = mesh(weld([
		part(box(0.18, 1.8, 0.18), 0x3a3d45, { x: -width * 0.38, y: 0.8, z: -0.12 }),
		part(box(0.18, 1.8, 0.18), 0x3a3d45, { x: width * 0.38, y: 0.8, z: -0.12 }),
		part(box(width + 0.2, height + 0.2, 0.14), 0x22242a, { y: 1.55 + height / 2, z: -0.09 }),
	]), paintedMaterial());
	return stand(new THREE.Group().add(face, legs), at.x, at.y, at.z, heading + Math.PI);
}

export function buildRoad(path, theme, wet) {
	const group = new THREE.Group();
	const lay = (geometry, material, castShadow = false) => {
		const m = mesh(geometry, material);
		m.receiveShadow = true;
		m.castShadow = castShadow;
		group.add(m);
		return m;
	};
	const painted = () => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

	const asphalt = quadSheet();
	strip(asphalt, path, -ROAD_HALF, ROAD_HALF, 0.06, 0xffffff);
	const map = asphaltTexture(theme.asphalt);
	lay(asphalt.build(), wet ? wetTarmac(map) : new THREE.MeshLambertMaterial({ map }));
	if (wet) addPuddles(group, path);

	const paint = quadSheet();
	const dull = new THREE.Color(theme.shoulder).multiplyScalar(0.93).getHex();
	const verge = (i) => (Math.floor(i / 4) % 2 ? theme.shoulder : dull);
	strip(paint, path, ROAD_HALF, WALL_HALF + 0.6, 0.02, verge);
	strip(paint, path, -WALL_HALF - 0.6, -ROAD_HALF, 0.02, verge);
	const wide = [ROAD_HALF - 0.35, ROAD_HALF + 1.5], narrow = [ROAD_HALF - 0.1, ROAD_HALF + 0.8];
	for (let i = 0; i < path.count; i++) {
		const bend = path.samples[i].curve;
		if (Math.abs(bend) < 0.011) continue;
		const tint = theme.kerb[Math.floor(i / 2) % 2];
		const [a, b] = bend > 0 ? wide : narrow, [c, d] = bend < 0 ? wide : narrow;
		strip(paint, path, a, b, 0.11, tint, i, i + 1);
		strip(paint, path, -d, -c, 0.11, tint, i, i + 1);
	}
	for (let slot = 0; slot < FIELD; slot++) {
		const [back, lateral] = gridSlot(slot);
		const i = Math.floor((path.length + back) / path.step);
		strip(paint, path, lateral - 1.7, lateral + 1.7, 0.09, 0xf4f6f8, i + 1, i + 2);
		strip(paint, path, lateral - 1.7, lateral - 1.45, 0.09, 0xf4f6f8, i - 1, i + 1);
		strip(paint, path, lateral + 1.45, lateral + 1.7, 0.09, 0xf4f6f8, i - 1, i + 1);
	}
	lay(paint.build(), painted());

	const barrier = quadSheet();
	wall(barrier, path, WALL_HALF, theme.wall);
	wall(barrier, path, -WALL_HALF, theme.wall);
	lay(barrier.build(), painted(), true);

	const start = path.samples[0];
	const line = lay(new THREE.PlaneGeometry(ROAD_HALF * 2, 4), new THREE.MeshLambertMaterial({ map: chequerTexture(16, 4) }));
	line.rotation.set(-Math.PI / 2, start.heading, 0, 'YXZ');
	line.position.set(start.x, start.y + 0.1, start.z);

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
			const at = path.pointAt(path.samples[corner.start].s - metres, outside);
			group.add(signBoard(boards[k], 1.7, 1.7, at, at.heading));
		});
	}
	return group;
}
