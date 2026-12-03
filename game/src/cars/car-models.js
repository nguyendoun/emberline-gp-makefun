// Builds the four car bodies from primitives and side profiles. Each has its own silhouette:
// an open-wheel single seater, a tall pickup, a long low wedge and a round bubble hatch.

import * as THREE from 'three';
import { part, weld, box, cylinder, ball, paintedMaterial } from '../track/shapes.js';
import { puffTexture } from '../track/textures.js';

const GLASS = 0x16263d;
const DARK = 0x16171c;
const CHROME = 0xcfd6e0;

/** A side view, as [z, y] points, extruded across the car's width. A point of four numbers is a curve. */
function profile(points, width, bevel = 0.1) {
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

const mirrored = (make) => [make(1), make(-1)];

const BODIES = {
  formula(paint, trim) {
    return {
      wheels: { front: [1.12, 0.46, 1.55, 0.46, 0.44], rear: [1.1, 0.55, -1.45, 0.55, 0.62] },
      paint: [
        part(profile([[-1.9, 0.3], [2.75, 0.28], [2.75, 0.44], [0.75, 0.9], [0.55, 0.78], [-0.35, 0.78], [-0.55, 1.3], [-0.95, 1.32], [-1.9, 0.75]], 0.82), paint),
        ...mirrored((s) => part(profile([[-1.35, 0.28], [0.55, 0.28], [0.35, 0.74], [-1.15, 0.68]], 0.55), paint, { x: s * 0.64 })),
        part(box(2.1, 0.1, 0.58), paint, { y: 1.38, z: -2.1, rx: 0.14 }),
        part(box(2.35, 0.08, 0.42), paint, { y: 0.26, z: 2.55 }),
      ],
      trim: [
        ...mirrored((s) => part(box(0.08, 0.72, 0.75), trim, { x: s * 1.08, y: 1.22, z: -2.1 })),
        ...mirrored((s) => part(box(0.1, 0.36, 0.55), trim, { x: s * 1.2, y: 0.38, z: 2.52 })),
        ...mirrored((s) => part(box(0.12, 0.75, 0.22), trim, { x: s * 0.28, y: 0.95, z: -2.05 })),
        part(box(1.6, 0.09, 0.14), trim, { y: 0.5, z: 1.55 }),
        part(box(1.6, 0.11, 0.16), trim, { y: 0.55, z: -1.45 }),
        part(box(0.6, 0.12, 0.9), trim, { y: 0.8, z: 0.1 }),
        part(ball(0.3, 12, 9), 0xffffff, { y: 1.08, z: -0.05 }),
        part(box(0.44, 0.13, 0.18), GLASS, { y: 1.09, z: 0.2 }),
        part(box(0.14, 0.03, 1.55), 0xffffff, { y: 0.79, z: 1.62, rx: 0.226 }),
        part(box(1.5, 0.16, 0.6), trim, { y: 0.2, z: -0.4 }),
      ],
      tail: { x: 0.2, y: 0.55, z: -2.05, w: 0.28 },
      exhaust: { x: 0.22, y: 0.4, z: -2.0 },
    };
  },
  truck(paint, trim) {
    return {
      wheels: { front: [1.08, 0.64, 1.5, 0.64, 0.5], rear: [1.08, 0.64, -1.45, 0.64, 0.54] },
      paint: [
        part(profile([[-0.35, 0.75], [2.4, 0.75], [2.45, 1.5], [1.35, 1.62], [0.85, 2.4], [-0.35, 2.42]], 2.12, 0.14), paint),
        ...mirrored((s) => part(box(0.2, 0.72, 2.15), paint, { x: s * 0.96, y: 1.25, z: -1.42 })),
        part(box(2.12, 0.72, 0.2), paint, { y: 1.25, z: -2.42 }),
        ...mirrored((s) => part(box(0.34, 0.22, 1.4), paint, { x: s * 1.1, y: 1.42, z: 1.5 })),
      ],
      trim: [
        part(box(1.8, 0.2, 2.1), trim, { y: 0.95, z: -1.38 }),
        part(box(2.16, 0.48, 0.86), GLASS, { y: 1.97, z: 0.22 }),
        part(box(1.86, 0.62, 0.1), GLASS, { y: 2.0, z: 1.11, rx: -0.59 }),
        part(box(1.8, 0.45, 0.1), GLASS, { y: 2.0, z: -0.38 }),
        part(box(2.2, 0.32, 0.3), trim, { y: 0.8, z: 2.48 }),
        part(box(2.2, 0.28, 0.28), CHROME, { y: 0.78, z: -2.58 }),
        part(box(1.35, 0.45, 0.08), DARK, { y: 1.2, z: 2.5 }),
        ...mirrored((s) => part(box(0.36, 0.26, 0.1), 0xfff3b8, { x: s * 0.77, y: 1.3, z: 2.51 })),
        ...mirrored((s) => part(box(0.14, 1.05, 0.14), trim, { x: s * 0.82, y: 1.95, z: -0.72 })),
        part(box(1.8, 0.14, 0.14), trim, { y: 2.5, z: -0.72 }),
        ...[-0.6, -0.2, 0.2, 0.6].map((x) => part(box(0.28, 0.24, 0.2), 0xfff3b8, { x, y: 2.68, z: -0.72 })),
        part(cylinder(0.52, 0.52, 0.34, 12), DARK, { y: 1.2, z: -1.25 }),
        part(box(0.85, 0.55, 0.75), 0x8a5a34, { x: 0.3, y: 1.3, z: -1.9 }),
        ...mirrored((s) => part(box(0.52, 0.55, 0.08), DARK, { x: s * 0.95, y: 0.55, z: -2.2 })),
        part(box(1.4, 0.45, 3.6), trim, { y: 0.65 }),
      ],
      tail: { x: 0.8, y: 1.3, z: -2.55, w: 0.26 },
      exhaust: { x: 0.55, y: 0.6, z: -2.55 },
    };
  },
  wedge(paint, trim) {
    return {
      wheels: { front: [1.05, 0.47, 1.52, 0.47, 0.42], rear: [1.07, 0.52, -1.48, 0.52, 0.54] },
      paint: [
        part(profile([[-2.35, 0.42], [2.62, 0.32], [2.68, 0.46], [1.0, 0.94], [-0.9, 1.0], [-2.38, 1.08]], 2.16, 0.12), paint),
        part(profile([[-0.55, 1.34], [0.05, 1.37], [-0.2, 1.45], [-0.75, 1.42]], 1.34, 0.04), paint),
        part(box(2.4, 0.1, 0.58), paint, { y: 1.62, z: -2.22, rx: 0.1 }),
        ...mirrored((s) => part(box(0.46, 0.3, 1.05), paint, { x: s * 0.9, y: 0.9, z: -1.5 })),
      ],
      trim: [
        part(profile([[-1.25, 0.96], [1.05, 0.92], [0.05, 1.38], [-0.65, 1.39]], 1.5, 0.08), GLASS),
        ...mirrored((s) => part(box(0.1, 0.62, 0.34), trim, { x: s * 0.72, y: 1.3, z: -2.2 })),
        ...mirrored((s) => part(box(0.1, 0.34, 0.7), trim, { x: s * 1.21, y: 1.62, z: -2.22 })),
        ...mirrored((s) => part(box(0.12, 0.26, 0.8), DARK, { x: s * 1.08, y: 0.7, z: -0.55 })),
        ...mirrored((s) => part(box(0.55, 0.07, 0.2), 0xfff3b8, { x: s * 0.62, y: 0.62, z: 2.15, rx: 0.28 })),
        part(box(2.18, 0.2, 0.5), DARK, { y: 0.36, z: -2.2 }),
        part(box(2.3, 0.1, 0.35), trim, { y: 0.3, z: 2.55 }),
        part(box(0.18, 0.025, 1.65), 0xffffff, { x: 0.28, y: 0.71, z: 1.8, rx: 0.283 }),
        part(box(0.18, 0.025, 1.65), 0xffffff, { x: -0.28, y: 0.71, z: 1.8, rx: 0.283 }),
      ],
      tail: { x: 0.68, y: 0.84, z: -2.39, w: 0.62 },
      exhaust: { x: 0.45, y: 0.5, z: -2.42 },
    };
  },
  bubble(paint, trim) {
    return {
      wheels: { front: [0.99, 0.47, 1.18, 0.47, 0.42], rear: [0.99, 0.47, -1.16, 0.47, 0.42] },
      paint: [
        part(profile([[-1.8, 0.45], [1.75, 0.45], [2.12, 0.55, 2.0, 1.0], [1.8, 1.3, 1.0, 1.36], [-1.82, 1.38], [-2.0, 0.9, -1.8, 0.45]], 1.96, 0.2), paint),
        part(profile([[-1.35, 2.06], [0.2, 2.1], [0.55, 2.04, 0.72, 1.9], [0.5, 2.28, -0.4, 2.3], [-1.3, 2.28, -1.55, 1.92]], 1.62, 0.14), trim),
      ],
      trim: [
        part(profile([[-1.7, 1.3], [1.1, 1.3], [0.75, 2.0, 0.2, 2.08], [-1.35, 2.06], [-1.7, 1.9, -1.7, 1.3]], 1.66, 0.12), GLASS),
        ...mirrored((s) => part(box(0.12, 0.78, 0.14), trim, { x: s * 0.79, y: 1.7, z: -0.35 })),
        ...mirrored((s) => part(ball(0.24, 10, 8), 0xfff3b8, { x: s * 0.6, y: 1.0, z: 1.93 })),
        part(box(1.9, 0.24, 0.3), CHROME, { y: 0.52, z: 1.95 }),
        part(box(1.9, 0.24, 0.3), CHROME, { y: 0.52, z: -1.9 }),
        part(box(0.7, 0.3, 0.06), 0xffffff, { y: 0.96, z: -1.96 }),
        part(cylinder(0.025, 0.025, 1.0, 5), DARK, { x: -0.6, y: 2.75, z: -1.1, rx: -0.3 }),
        part(ball(0.12, 8, 6), 0xffcf33, { x: -0.6, y: 3.23, z: -1.25 }),
        part(box(1.2, 0.12, 0.45), trim, { y: 2.17, z: -1.55, rx: 0.2 }),
      ],
      tail: { x: 0.68, y: 1.14, z: -1.9, w: 0.3 },
      exhaust: { x: 0.5, y: 0.48, z: -2.0 },
    };
  },
};

function wheel(radius, width, rim) {
  const mesh = new THREE.Mesh(weld([
    part(cylinder(radius, radius, width, 16), 0x17181c, { rz: Math.PI / 2 }),
    part(cylinder(radius * 0.62, radius * 0.62, width + 0.03, 10), rim, { rz: Math.PI / 2 }),
    part(box(width + 0.06, radius * 1.1, radius * 0.17), DARK),
    part(box(width + 0.06, radius * 0.17, radius * 1.1), DARK),
    part(cylinder(radius * 0.18, radius * 0.18, width + 0.1, 8), 0xffffff, { rz: Math.PI / 2 }),
  ]), paintedMaterial());
  mesh.castShadow = true;
  return mesh;
}

let puff;

export function buildCar(spec, paint = spec.paint, { ghost = false, headlights = false } = {}) {
  puff ??= puffTexture();
  const design = BODIES[spec.shape](paint, spec.trim);
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const body = new THREE.Group();
  group.add(body);

  // A little of its own colour glows through, so paint stays true on the shaded side.
  const gloss = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.16, envMapIntensity: 0.85, emissive: paint, emissiveIntensity: 0.13 });
  const shell = new THREE.Mesh(weld(design.paint), gloss);
  const fittings = new THREE.Mesh(weld(design.trim), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15 }));
  body.add(shell, fittings);

  const brake = new THREE.MeshBasicMaterial({ color: 0x8a1210, toneMapped: false });
  const flames = [];
  for (const s of [-1, 1]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(design.tail.w, 0.15, 0.1), brake);
    lamp.position.set(s * design.tail.x, design.tail.y, design.tail.z);
    body.add(lamp);
    const flame = new THREE.Group();
    for (const [r, len, tint] of [[0.24, 1.9, 0x3aa8ff], [0.12, 1.15, 0xe8fbff]]) {
      const tongue = new THREE.Mesh(new THREE.ConeGeometry(r, len, 9, 1, true), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
      tongue.rotation.x = -Math.PI / 2;
      tongue.position.z = -len / 2;
      flame.add(tongue);
    }
    flame.position.set(s * design.exhaust.x, design.exhaust.y, design.exhaust.z);
    flame.visible = false;
    body.add(flame);
    flames.push(flame);
  }

  const wheels = [], pivots = [];
  for (const end of ['front', 'rear']) {
    const [x, y, z, radius, width] = design.wheels[end];
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(s * x, y, z);
      const w = wheel(radius, width, spec.shape === 'truck' ? 0xaab2bd : 0xd9dee6);
      pivot.add(w);
      group.add(pivot);
      wheels.push({ mesh: w, radius });
      if (end === 'front') pivots.push(pivot);
    }
  }

  group.traverse((o) => {
    if (o.isMesh && !o.material.transparent) o.castShadow = true;
  });

  if (headlights) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(9, 16), new THREE.MeshBasicMaterial({ map: puff, color: 0xffdf9a, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false }));
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(0, 0.2, 9.5);
    group.add(beam);
  }

  if (ghost) {
    const veil = new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.28, depthWrite: false });
    group.traverse((o) => {
      if (o.isMesh) { o.material = veil; o.castShadow = false; }
    });
  }

  return { group, body, wheels, pivots, brake, flames };
}

/** A small floating name plate for a rival. */
export function nameTag(text, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const g = canvas.getContext('2d');
  g.fillStyle = 'rgba(10,14,24,0.72)';
  g.beginPath();
  g.roundRect(4, 8, 248, 48, 12);
  g.fill();
  g.fillStyle = `#${paint.toString(16).padStart(6, '0')}`;
  g.fillRect(16, 18, 12, 28);
  g.fillStyle = '#ffffff';
  g.font = '800 30px Arial, sans-serif';
  g.textBaseline = 'middle';
  g.fillText(text.toUpperCase(), 40, 34, 205);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(2.6, 0.65, 1);
  sprite.position.y = 3.5;
  return sprite;
}
