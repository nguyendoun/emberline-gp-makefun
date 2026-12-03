// A tiny kit for building models in code: paint primitives, then weld them into one mesh.

import * as THREE from 'three';

const colour = new THREE.Color();

/** One painted primitive, placed: part(geometry, hex, {x, y, z, rx, ry, rz, sx, sy, sz}). */
export function part(geometry, hex, at = {}) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(at.x ?? 0, at.y ?? 0, at.z ?? 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(at.rx ?? 0, at.ry ?? 0, at.rz ?? 0)),
    new THREE.Vector3(at.sx ?? 1, at.sy ?? 1, at.sz ?? 1),
  );
  g.applyMatrix4(m);
  colour.set(hex);
  const n = g.attributes.position.count;
  const colours = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) colour.toArray(colours, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  return g;
}

export function weld(parts) {
  const total = parts.reduce((sum, g) => sum + g.attributes.position.count, 0);
  const position = new Float32Array(total * 3), normal = new Float32Array(total * 3), color = new Float32Array(total * 3);
  let offset = 0;
  for (const g of parts) {
    position.set(g.attributes.position.array, offset);
    normal.set(g.attributes.normal.array, offset);
    color.set(g.attributes.color.array, offset);
    offset += g.attributes.position.count * 3;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(position, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  out.setAttribute('color', new THREE.BufferAttribute(color, 3));
  return out;
}

export const paintedMaterial = (extra = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...extra });

/** Welds painted parts into one mesh standing at (x, y, z), turned to a heading. */
export function solid(parts, x, y, z, shadow = true, turn = 0) {
  const mesh = new THREE.Mesh(weld(parts), paintedMaterial());
  mesh.position.set(x, y, z);
  mesh.rotation.y = turn;
  mesh.castShadow = shadow;
  return mesh;
}

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cylinder = (top, bottom, h, sides = 10) => new THREE.CylinderGeometry(top, bottom, h, sides);
export const cone = (r, h, sides = 8) => new THREE.ConeGeometry(r, h, sides);
export const ball = (r, w = 10, h = 7) => new THREE.SphereGeometry(r, w, h);
export const rock = (r) => new THREE.DodecahedronGeometry(r, 0);

/** Collects loose quads (road paint, walls, kerbs) into one vertex-coloured geometry. */
export function quadSheet() {
  const position = [], color = [], uv = [];
  const corner = (p, u, v) => { position.push(p[0], p[1], p[2]); uv.push(u, v); };
  return {
    /** a-b is the near edge (left, right), c-d the far edge (left, right). */
    add(a, b, c, d, hex, v0 = 0, v1 = 1) {
      colour.set(hex);
      corner(a, 0, v0); corner(b, 1, v0); corner(c, 0, v1);
      corner(c, 0, v1); corner(b, 1, v0); corner(d, 1, v1);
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
