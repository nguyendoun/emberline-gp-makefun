// What every car body is shaped with: extruded side profiles, slabs, mirrored pairs, colours.

import * as THREE from 'three';
import { part, box } from '../track/shapes.js';

export const GLASS = 0x16263d;
export const DARK = 0x16171c;
export const CHROME = 0xcfd6e0;
export const LAMP = 0xfff3b8;

/** A side view, as [z, y] points, extruded across the car's width. A point of four numbers is a curve. */
export function profile(points, width, bevel = 0.1) {
	const shape = new THREE.Shape();
	shape.moveTo(...points[0]);
	for (const p of points.slice(1)) {
		if (p.length === 4) shape.quadraticCurveTo(...p);
		else shape.lineTo(...p);
	}
	const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 8 });
	return g.rotateY(-Math.PI / 2).translate(width / 2 - bevel, 0, 0);
}

/** The same part on both sides of the car: x and the turns about y and z are mirrored. */
export const pair = (geometry, tint, at) =>
	[1, -1].map((s) => part(geometry, tint, { ...at, x: s * at.x, ry: s * (at.ry ?? 0), rz: s * (at.rz ?? 0) }));

/** A painted box w wide, h high, d long, centred at (x, y, z) and tipped nose-down by rx. */
export const slab = (w, h, d, tint, x = 0, y = 0, z = 0, rx = 0) => part(box(w, h, d), tint, { x, y, z, rx });
/** A slab on each side of the car. */
export const slabs = (w, h, d, tint, x, y, z, rx) => [slab(w, h, d, tint, x, y, z, rx), slab(w, h, d, tint, -x, y, z, rx)];
