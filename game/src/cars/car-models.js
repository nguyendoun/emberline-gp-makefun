// Builds any car from its body design. The open-wheeler, pickup, wedge and bubble hatch are here.
// A design lists wheels as [half track, height, z, radius, width] for each axle.

import * as THREE from 'three';
import { part, weld, mesh, stand, glow, box, cylinder, ball, paintedMaterial } from '../track/shapes.js';
import { puffTexture, canvasTexture } from '../track/textures.js';
import { hex } from '../core/math.js';
import { profile, pair, slab, slabs, GLASS, DARK, CHROME, LAMP } from './body-kit.js';
import { buggy, roadster, van, prototype } from './special-bodies.js';

const BODIES = {
	buggy, roadster, van, prototype,
	formula: (paint, trim) => ({
		wheels: { front: [1.12, 0.46, 1.55, 0.46, 0.44], rear: [1.1, 0.55, -1.45, 0.55, 0.62] },
		paint: [
			part(profile([[-1.9, 0.3], [2.75, 0.28], [2.75, 0.44], [0.75, 0.9], [0.55, 0.78], [-0.35, 0.78], [-0.55, 1.3], [-0.95, 1.32], [-1.9, 0.75]], 0.82), paint),
			...pair(profile([[-1.35, 0.28], [0.55, 0.28], [0.35, 0.74], [-1.15, 0.68]], 0.55), paint, { x: 0.64 }),
			slab(2.1, 0.1, 0.58, paint, 0, 1.38, -2.1, 0.14),
			slab(2.35, 0.08, 0.42, paint, 0, 0.26, 2.55),
		],
		trim: [
			...slabs(0.08, 0.72, 0.75, trim, 1.08, 1.22, -2.1),
			...slabs(0.1, 0.36, 0.55, trim, 1.2, 0.38, 2.52),
			...slabs(0.12, 0.75, 0.22, trim, 0.28, 0.95, -2.05),
			slab(1.6, 0.09, 0.14, trim, 0, 0.5, 1.55),
			slab(1.6, 0.11, 0.16, trim, 0, 0.55, -1.45),
			slab(0.6, 0.12, 0.9, trim, 0, 0.8, 0.1),
			part(ball(0.3, 12, 9), 0xffffff, { y: 1.08, z: -0.05 }),
			slab(0.44, 0.13, 0.18, GLASS, 0, 1.09, 0.2),
			slab(0.14, 0.03, 1.55, 0xffffff, 0, 0.79, 1.62, 0.226),
			slab(1.5, 0.16, 0.6, trim, 0, 0.2, -0.4),
		],
		tail: { x: 0.2, y: 0.55, z: -2.05, w: 0.28 },
		exhaust: { x: 0.22, y: 0.4, z: -2.0 },
	}),
	truck: (paint, trim) => ({
		rim: 0x8b95a5,
		wheels: { front: [1.08, 0.64, 1.5, 0.64, 0.5], rear: [1.08, 0.64, -1.45, 0.64, 0.54] },
		paint: [
			part(profile([[-0.35, 0.75], [2.4, 0.75], [2.45, 1.5], [1.35, 1.62], [0.85, 2.4], [-0.35, 2.42]], 2.12, 0.14), paint),
			...slabs(0.2, 0.72, 2.15, paint, 0.96, 1.25, -1.42),
			slab(2.12, 0.72, 0.2, paint, 0, 1.25, -2.42),
			...slabs(0.34, 0.22, 1.4, paint, 1.1, 1.42, 1.5),
		],
		trim: [
			slab(1.8, 0.2, 2.1, trim, 0, 0.95, -1.38),
			slab(2.16, 0.48, 0.86, GLASS, 0, 1.97, 0.22),
			slab(1.86, 0.62, 0.1, GLASS, 0, 2.0, 1.11, -0.59),
			slab(1.8, 0.45, 0.1, GLASS, 0, 2.0, -0.38),
			slab(2.2, 0.32, 0.3, trim, 0, 0.8, 2.48),
			slab(2.2, 0.28, 0.28, CHROME, 0, 0.78, -2.58),
			slab(1.35, 0.45, 0.08, DARK, 0, 1.2, 2.5),
			...slabs(0.36, 0.26, 0.1, LAMP, 0.77, 1.3, 2.51),
			...slabs(0.14, 1.05, 0.14, trim, 0.82, 1.95, -0.72),
			slab(1.8, 0.14, 0.14, trim, 0, 2.5, -0.72),
			...[-0.6, -0.2, 0.2, 0.6].map((x) => slab(0.28, 0.24, 0.2, LAMP, x, 2.68, -0.72)),
			part(cylinder(0.52, 0.52, 0.34, 12), DARK, { y: 1.2, z: -1.25 }),
			slab(0.85, 0.55, 0.75, 0x8a5a34, 0.3, 1.3, -1.9),
			...slabs(0.52, 0.55, 0.08, DARK, 0.95, 0.55, -2.2),
			slab(1.4, 0.45, 3.6, trim, 0, 0.65),
		],
		tail: { x: 0.8, y: 1.3, z: -2.55, w: 0.26 },
		exhaust: { x: 0.55, y: 0.6, z: -2.55 },
	}),
	wedge: (paint, trim) => ({
		wheels: { front: [1.05, 0.47, 1.52, 0.47, 0.42], rear: [1.07, 0.52, -1.48, 0.52, 0.54] },
		paint: [
			part(profile([[-2.35, 0.42], [2.62, 0.32], [2.68, 0.46], [1.0, 0.94], [-0.9, 1.0], [-2.38, 1.08]], 2.16, 0.12), paint),
			part(profile([[-0.55, 1.34], [0.05, 1.37], [-0.2, 1.45], [-0.75, 1.42]], 1.34, 0.04), paint),
			slab(2.4, 0.1, 0.58, paint, 0, 1.62, -2.22, 0.1),
			...slabs(0.46, 0.3, 1.05, paint, 0.9, 0.9, -1.5),
		],
		trim: [
			part(profile([[-1.25, 0.96], [1.05, 0.92], [0.05, 1.38], [-0.65, 1.39]], 1.5, 0.08), GLASS),
			...slabs(0.1, 0.62, 0.34, trim, 0.72, 1.3, -2.2),
			...slabs(0.1, 0.34, 0.7, trim, 1.21, 1.62, -2.22),
			...slabs(0.12, 0.26, 0.8, DARK, 1.08, 0.7, -0.55),
			...slabs(0.55, 0.07, 0.2, LAMP, 0.62, 0.62, 2.15, 0.28),
			slab(2.18, 0.2, 0.5, DARK, 0, 0.36, -2.2),
			slab(2.3, 0.1, 0.35, trim, 0, 0.3, 2.55),
			...slabs(0.18, 0.025, 1.65, 0xffffff, 0.28, 0.71, 1.8, 0.283),
		],
		tail: { x: 0.68, y: 0.84, z: -2.39, w: 0.62 },
		exhaust: { x: 0.45, y: 0.5, z: -2.42 },
	}),
	bubble: (paint, trim) => ({
		wheels: { front: [0.99, 0.47, 1.18, 0.47, 0.42], rear: [0.99, 0.47, -1.16, 0.47, 0.42] },
		paint: [
			part(profile([[-1.8, 0.45], [1.75, 0.45], [2.12, 0.55, 2.0, 1.0], [1.8, 1.3, 1.0, 1.36], [-1.82, 1.38], [-2.0, 0.9, -1.8, 0.45]], 1.96, 0.2), paint),
			part(profile([[-1.35, 2.06], [0.2, 2.1], [0.55, 2.04, 0.72, 1.9], [0.5, 2.28, -0.4, 2.3], [-1.3, 2.28, -1.55, 1.92]], 1.62, 0.14), trim),
		],
		trim: [
			part(profile([[-1.7, 1.3], [1.1, 1.3], [0.75, 2.0, 0.2, 2.08], [-1.35, 2.06], [-1.7, 1.9, -1.7, 1.3]], 1.66, 0.12), GLASS),
			...slabs(0.12, 0.78, 0.14, trim, 0.79, 1.7, -0.35),
			...pair(ball(0.24, 10, 8), LAMP, { x: 0.6, y: 1.0, z: 1.93 }),
			slab(1.9, 0.24, 0.3, CHROME, 0, 0.52, 1.95),
			slab(1.9, 0.24, 0.3, CHROME, 0, 0.52, -1.9),
			slab(0.7, 0.3, 0.06, 0xffffff, 0, 0.96, -1.96),
			part(cylinder(0.025, 0.025, 1.0, 5), DARK, { x: -0.6, y: 2.75, z: -1.1, rx: -0.3 }),
			part(ball(0.12, 8, 6), 0xffcf33, { x: -0.6, y: 3.23, z: -1.25 }),
			slab(1.2, 0.12, 0.45, trim, 0, 2.17, -1.55, 0.2),
		],
		tail: { x: 0.68, y: 1.14, z: -1.9, w: 0.3 },
		exhaust: { x: 0.5, y: 0.48, z: -2.0 },
	}),
};

function wheel(radius, width, rim) {
	const hub = { rz: Math.PI / 2 };
	const tyre = mesh(weld([
		part(cylinder(radius, radius, width, 16), 0x17181c, hub),
		part(cylinder(radius * 0.62, radius * 0.62, width + 0.03, 10), rim, hub),
		part(box(width + 0.06, radius * 1.1, radius * 0.17), DARK),
		part(box(width + 0.06, radius * 0.17, radius * 1.1), DARK),
		part(cylinder(radius * 0.18, radius * 0.18, width + 0.1, 8), 0xffffff, hub),
	]), paintedMaterial());
	tyre.castShadow = true;
	return tyre;
}

export function buildCar(spec, paint = spec.paint, { ghost = false, headlights = false } = {}) {
	const design = BODIES[spec.shape](paint, spec.trim);
	const group = new THREE.Group(), body = new THREE.Group();
	group.rotation.order = 'YXZ';
	group.add(body);

	// A little of its own colour glows through, so paint stays true on the shaded side.
	const gloss = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.16, envMapIntensity: 0.85, emissive: paint, emissiveIntensity: 0.13 });
	body.add(mesh(weld(design.paint), gloss), mesh(weld(design.trim), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15 })));

	const brake = glow(0x8a1210);
	const flames = [-1, 1].map((s) => {
		const flame = stand(new THREE.Group(), s * design.exhaust.x, design.exhaust.y, design.exhaust.z);
		for (const [r, len, color] of [[0.24, 1.9, 0x3aa8ff], [0.12, 1.15, 0xe8fbff]]) {
			flame.add(mesh(
				new THREE.ConeGeometry(r, len, 9, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -len / 2),
				new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
			));
		}
		flame.visible = false;
		body.add(flame, mesh(new THREE.BoxGeometry(design.tail.w, 0.15, 0.1), brake, s * design.tail.x, design.tail.y, design.tail.z));
		return flame;
	});

	const wheels = [], pivots = [];
	for (const end of ['front', 'rear']) {
		const [x, y, z, radius, width] = design.wheels[end];
		for (const s of [-1, 1]) {
			const tyre = wheel(radius, width, design.rim ?? 0xd9dee6);
			const pivot = stand(new THREE.Group().add(tyre), s * x, y, z);
			group.add(pivot);
			wheels.push({ mesh: tyre, radius });
			if (end === 'front') pivots.push(pivot);
		}
	}
	group.traverse((o) => {
		if (o.isMesh && !o.material.transparent) o.castShadow = true;
	});

	if (headlights) {
		const beam = new THREE.MeshBasicMaterial({ map: puffTexture(), color: 0xffdf9a, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false });
		group.add(mesh(new THREE.PlaneGeometry(9, 16).rotateX(-Math.PI / 2), beam, 0, 0.2, 9.5));
	}
	if (ghost) {
		const veil = new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.28, depthWrite: false });
		group.traverse((o) => {
			if (o.isMesh) Object.assign(o, { material: veil, castShadow: false });
		});
	}
	return { group, body, wheels, pivots, brake, flames };
}

/** A small floating name plate for a rival. */
export function nameTag(text, paint) {
	const map = canvasTexture(256, 64, (g) => {
		g.fillStyle = 'rgba(10,14,24,0.72)';
		g.beginPath();
		g.roundRect(4, 8, 248, 48, 12);
		g.fill();
		g.fillStyle = hex(paint);
		g.fillRect(16, 18, 12, 28);
		g.fillStyle = '#ffffff';
		g.font = '800 30px Arial, sans-serif';
		g.textBaseline = 'middle';
		g.fillText(text.toUpperCase(), 40, 34, 205);
	});
	const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
	tag.scale.set(2.6, 0.65, 1);
	tag.position.y = 3.5;
	return tag;
}
