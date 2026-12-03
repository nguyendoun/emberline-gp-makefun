import * as THREE from 'three';
import { WALL_HALF } from './path.js';
import { paintedMaterial, glow, mesh } from './shapes.js';
import { puffTexture } from './textures.js';
import { palmTree, pineTree, mapleTree, deadTree, cactus, boulder, bush, house, sailboat, lampPost, flagPole } from './prop-models.js';
import { createRandom } from '../core/random.js';

const CHUNK = 170;
const dummy = new THREE.Object3D();

function instances(group, geometry, places, castShadow = true) {
	const patches = new Map();
	for (const p of places) {
		const key = `${Math.floor(p.x / CHUNK)}:${Math.floor(p.z / CHUNK)}`;
		patches.set(key, [...(patches.get(key) ?? []), p]);
	}
	const material = paintedMaterial();
	for (const patch of patches.values()) {
		const batch = new THREE.InstancedMesh(geometry, material, patch.length);
		patch.forEach((p, i) => {
			dummy.position.set(p.x, p.y, p.z);
			dummy.rotation.set(0, p.turn, 0);
			dummy.scale.setScalar(p.scale);
			dummy.updateMatrix();
			batch.setMatrixAt(i, dummy.matrix);
		});
		batch.computeBoundingSphere();
		batch.castShadow = castShadow;
		batch.receiveShadow = true;
		group.add(batch);
	}
}

export function buildScenery(path, terrain, theme, track) {
	const kind = track.land, wet = track.weather === 'rain';
	const group = new THREE.Group();
	const random = createRandom(kind.charCodeAt(0) * 131 + 7);
	const taken = [];
	const put = (geometry, places, castShadow) => instances(group, geometry, places, castShadow);

	function spots(count, near, far, { minScale = 0.8, maxScale = 1.25, room = 3, sink = 0.15, face = false } = {}) {
		const found = [];
		for (let tries = 0; tries < count * 40 && found.length < count; tries++) {
			const s = path.samples[Math.floor(random() * path.count)];
			const off = (random() < 0.5 ? -1 : 1) * (WALL_HALF + near + random() * (far - near));
			const x = s.x + s.lx * off + random.range(-6, 6), z = s.z + s.lz * off + random.range(-6, 6);
			const d = terrain.roadDistance(x, z), y = terrain.heightAt(x, z);
			if (d < WALL_HALF + near || d > WALL_HALF + far + 8 || (theme.water && y < 0.5)) continue;
			if (taken.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < (t.room + room) ** 2)) continue;
			taken.push({ x, z, room });
			const turn = face ? Math.atan2(s.x - x, s.z - z) : random() * Math.PI * 2;
			found.push({ x, y: y - sink, z, turn, scale: random.range(minScale, maxScale) });
		}
		return found;
	}

	const flags = [];
	for (let k = -5; k <= 5; k++) {
		for (const side of k ? [-1, 1] : []) {
			const at = path.pointAt(k * 11, side * (WALL_HALF + 1.6));
			flags.push({ x: at.x, y: at.y - 0.4, z: at.z, turn: at.heading, scale: 1 });
		}
	}
	[0xffd23f, 0xe8332c, 0x1f8fff].forEach((cloth, n) => put(flagPole(cloth), flags.filter((_, i) => i % 3 === n)));

	if (kind === 'coast') {
		for (const [wallTint, roof] of [[0xfdf6e9, 0xd5603a], [0xffd9a8, 0x2f7fb5], [0xcfeee4, 0xb5453a]]) {
			put(house(wallTint, roof, 0x3a6f9e), spots(11, 9, 30, { room: 6, face: true }));
		}
		put(palmTree(), spots(wet ? 50 : 230, 1.8, 42, { maxScale: 1.4 }));
		put(pineTree(false), spots(80, 9, 40, { maxScale: 1.4 }));
		put(bush(0x3f9d4a), spots(260, 1.5, 36, { maxScale: 1.6 }), false);
		put(bush(0xff7fb0), spots(60, 1.4, 22, { minScale: 0.5, maxScale: 0.9 }), false);
		put(bush(0xffd84a), spots(60, 1.4, 22, { minScale: 0.45, maxScale: 0.8 }), false);
		put(boulder(0xa59a86), spots(80, 3, 55, { maxScale: 2 }));
		const boats = [], { x0, z0, width, depth } = terrain.area;
		for (let i = 0; i < 400 && boats.length < 16; i++) {
			const x = x0 + random() * width, z = z0 + random() * depth;
			if (terrain.roadDistance(x, z) > 135) boats.push({ x, y: -0.8, z, turn: random() * 6.3, scale: random.range(1.2, 2.2) });
		}
		put(sailboat(), boats, false);
	} else if (kind === 'canyon') {
		put(cactus(), spots(130, 2, 42, { maxScale: 1.5 }));
		put(boulder(0xb4552d), spots(170, 1.6, 40, { maxScale: 2.3 }));
		put(bush(0x9a8a45), spots(190, 1.4, 34), false);
		put(house(0xc9905a, 0x7a3b26, 0xffd27a), spots(6, 8, 18, { room: 6, face: true }));
	} else if (kind === 'forest') {
		for (const leaf of [0xe2561f, 0xf2a51c, 0xb8331f, 0xd9c22a]) {
			put(mapleTree(leaf), spots(120, 1.8, 55, { maxScale: 1.55, room: 2.2 }));
		}
		put(pineTree(false), spots(90, 8, 70, { maxScale: 1.7 }));
		put(bush(0xc9621c), spots(200, 1.4, 30), false);
		put(boulder(0x8a7a62), spots(60, 1.6, 36, { maxScale: 1.7 }));
		put(house(0xb4442c, 0x4a3a34, 0xffe29a), spots(9, 8, 26, { room: 6, face: true }));
	} else if (kind === 'volcano') {
		put(boulder(0x2c222a), spots(260, 1.6, 55, { maxScale: 2.6 }));
		put(deadTree(), spots(130, 2, 44, { maxScale: 1.5 }));
		put(bush(0x6a4038), spots(130, 1.4, 30), false);
	} else if (kind === 'salt') {
		put(boulder(0xc9cdd6), spots(70, 2, 60, { minScale: 0.4, maxScale: 1.2 }), false);
		put(boulder(0xb0684a), spots(26, 8, 70, { maxScale: 2.2 }));
		put(flagPole(0xff5a1f), spots(60, 1.6, 4, { room: 8 }), false);
	} else if (kind === 'city') {
		put(palmTree(), spots(46, 1.8, 6, { minScale: 0.9, maxScale: 1.1, room: 7 }));
		put(bush(0x2e7d6a), spots(120, 1.4, 8), false);
	} else {
		put(pineTree(true), spots(520, 2, 62, { minScale: 0.8, maxScale: 1.7, room: 1.8 }));
		put(pineTree(false), spots(120, 3, 70, { maxScale: 1.5, room: 1.8 }));
		put(boulder(0x7d8bab), spots(80, 1.6, 30, { maxScale: 1.8 }));
		const cabins = spots(16, 6, 20, { room: 6, face: true });
		put(house(0x7a4e33, 0xeaf2ff, 0x22150c), cabins);
		const pane = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.95, 0.9), glow(0xffc65c), cabins.length * 2);
		const up = new THREE.Vector3(0, 1, 0);
		cabins.forEach((c, i) => [-1.9, 1.9].forEach((x, k) => {
			dummy.position.set(x, 2.0, 2.41).multiplyScalar(c.scale).applyAxisAngle(up, c.turn);
			dummy.position.x += c.x;
			dummy.position.y += c.y;
			dummy.position.z += c.z;
			dummy.rotation.set(0, c.turn, 0);
			dummy.scale.setScalar(c.scale);
			dummy.updateMatrix();
			pane.setMatrixAt(i * 2 + k, dummy.matrix);
		}));
		group.add(pane);
	}
	if (track.night) group.add(buildLamps(path));
	return group;
}

function buildLamps(path) {
	const group = new THREE.Group(), posts = [];
	const pool = new THREE.MeshBasicMaterial({ map: puffTexture(), color: 0xffc070, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
	const disc = new THREE.PlaneGeometry(17, 17).rotateX(-Math.PI / 2), globe = new THREE.SphereGeometry(0.34, 8, 6), bulb = glow(0xffe3a0);
	for (let s = 20, n = 0; s < path.length; s += 46, n++) {
		const side = n % 2 ? 1 : -1;
		const at = path.pointAt(s, side * (WALL_HALF + 1.2)), lit = path.pointAt(s, side * 7), head = path.pointAt(s, side * (WALL_HALF - 0.25));
		posts.push({ x: at.x, y: at.y - 0.3, z: at.z, turn: at.heading + (side > 0 ? 0 : Math.PI), scale: 1.1 });
		group.add(mesh(disc, pool, lit.x, lit.y + 0.16, lit.z), mesh(globe, bulb, head.x, head.y + 6, head.z));
	}
	instances(group, lampPost(), posts, false);
	return group;
}
