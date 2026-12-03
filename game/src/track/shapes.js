// A tiny kit for building models in code: paint primitives, weld them into one mesh, stand it somewhere.

import * as THREE from 'three';

const colour = new THREE.Color();

export function part(geometry, hex, at = {}) {
	const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
	g.applyMatrix4(new THREE.Matrix4().compose(
		new THREE.Vector3(at.x ?? 0, at.y ?? 0, at.z ?? 0),
		new THREE.Quaternion().setFromEuler(new THREE.Euler(at.rx ?? 0, at.ry ?? 0, at.rz ?? 0)),
		new THREE.Vector3(at.sx ?? 1, at.sy ?? 1, at.sz ?? 1),
	));
	colour.set(hex);
	const colours = new Float32Array(g.attributes.position.count * 3);
	for (let i = 0; i < colours.length; i += 3) colour.toArray(colours, i);
	g.setAttribute('color', new THREE.BufferAttribute(colours, 3));
	return g;
}

export function weld(parts) {
	const out = new THREE.BufferGeometry();
	for (const name of ['position', 'normal', 'color']) {
		const all = new Float32Array(parts.reduce((sum, g) => sum + g.attributes[name].array.length, 0));
		let offset = 0;
		for (const g of parts) {
			all.set(g.attributes[name].array, offset);
			offset += g.attributes[name].array.length;
		}
		out.setAttribute(name, new THREE.BufferAttribute(all, 3));
	}
	parts.forEach((g) => g.dispose());
	return out;
}

export const paintedMaterial = (extra) => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...extra });
export const glow = (color, extra) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...extra });

export function stand(object, x, y, z, turn = 0) {
	object.position.set(x, y, z);
	object.rotation.y = turn;
	return object;
}

export const mesh = (geometry, material, x = 0, y = 0, z = 0, turn = 0) => stand(new THREE.Mesh(geometry, material), x, y, z, turn);

export function solid(parts, x, y, z, shadow = true, turn = 0) {
	const m = mesh(weld(parts), paintedMaterial(), x, y, z, turn);
	m.castShadow = shadow;
	return m;
}

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cylinder = (top, bottom, h, sides = 10) => new THREE.CylinderGeometry(top, bottom, h, sides);
export const cone = (r, h, sides = 8) => new THREE.ConeGeometry(r, h, sides);
export const ball = (r, w = 10, h = 7) => new THREE.SphereGeometry(r, w, h);
export const rock = (r) => new THREE.DodecahedronGeometry(r, 0);

export function quadSheet() {
	const position = [], color = [], uv = [];
	return {
		add(a, b, c, d, tint, v0 = 0, v1 = 1) {
			colour.set(tint);
			position.push(...a, ...b, ...c, ...c, ...b, ...d);
			uv.push(0, v0, 1, v0, 0, v1, 0, v1, 1, v0, 1, v1);
			for (let i = 0; i < 6; i++) color.push(colour.r, colour.g, colour.b);
		},
		build() {
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
			g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
			g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
			g.computeVertexNormals();
			return g;
		},
	};
}

export function disposeTree(root) {
	root.traverse((o) => {
		o.geometry?.dispose();
		for (const m of [].concat(o.material ?? [])) {
			m.map?.dispose();
			m.dispose();
		}
	});
}
