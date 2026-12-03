// What every car body is shaped with: extruded side profiles, mirrored pairs and shared colours.

import * as THREE from 'three';

export const GLASS = 0x16263d;
export const DARK = 0x16171c;
export const CHROME = 0xcfd6e0;
export const LAMP = 0xfff3b8;

/** A side view, as [z, y] points, extruded across the car's width. A point of four numbers is a curve. */
export function profile(points, width, bevel = 0.1) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (const p of points.slice(1)) {
    if (p.length === 4) shape.quadraticCurveTo(p[0], p[1], p[2], p[3]);
    else shape.lineTo(p[0], p[1]);
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 8 });
  g.rotateY(-Math.PI / 2);
  g.translate(width / 2 - bevel, 0, 0);
  return g;
}

export const mirrored = (make) => [make(1), make(-1)];
