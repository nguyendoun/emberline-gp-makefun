// Black rubber left on the road wherever tyres slide, kept in a ring so old marks fade out first.

import * as THREE from 'three';

const LIMIT = 2600;

export function createSkidMarks(snow) {
  const position = new Float32Array(LIMIT * 18);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    color: snow ? 0x151b30 : 0x0c0b0d, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -4,
  }));
  mesh.frustumCulled = false;
  let cursor = 0;
  const tracks = new Map();

  function quad(a, b) {
    const w = 0.24;
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
    const nx = (-dz / len) * w, nz = (dx / len) * w;
    const v = [
      a.x + nx, a.y, a.z + nz, a.x - nx, a.y, a.z - nz, b.x + nx, b.y, b.z + nz,
      b.x + nx, b.y, b.z + nz, a.x - nx, a.y, a.z - nz, b.x - nx, b.y, b.z - nz,
    ];
    position.set(v, cursor * 18);
    cursor = (cursor + 1) % LIMIT;
    geometry.attributes.position.needsUpdate = true;
  }

  return {
    mesh,
    /** Draws from where this wheel last was; pass null when the tyre grips again. */
    trace(id, point) {
      const last = tracks.get(id);
      if (!point) {
        tracks.delete(id);
        return;
      }
      if (!last) tracks.set(id, point);
      else if (Math.hypot(point.x - last.x, point.z - last.z) > 0.7) {
        quad(last, point);
        tracks.set(id, point);
      }
    },
  };
}
