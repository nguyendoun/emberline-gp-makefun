// Rolls the land around a circuit: flat beside the road, hills, mesas, mountains or sea beyond it.

import * as THREE from 'three';
import { valueNoise, createRandom } from '../core/random.js';
import { smooth, lerp } from '../core/math.js';

const CELL = 5;
const MARGIN = 260;

export function buildTerrain(path, theme, kind) {
  const noise = valueNoise(kind.length * 977);
  const random = createRandom(31);
  const { minX, maxX, minZ, maxZ } = path.bounds;
  const x0 = minX - MARGIN, z0 = minZ - MARGIN;
  const cols = Math.ceil((maxX - minX + MARGIN * 2) / CELL) + 1;
  const rows = Math.ceil((maxZ - minZ + MARGIN * 2) / CELL) + 1;
  const heights = new Float32Array(cols * rows);
  const distances = new Float32Array(cols * rows);

  const landform = (x, z, d, roadY) => {
    const roll = noise(x / 62, z / 62) * 0.65 + noise(x / 23, z / 23) * 0.35;
    if (kind === 'coast') {
      const hills = 1 + roll * 11;
      const shore = 62 + noise(x / 48 + 9, z / 48) * 55;
      return lerp(hills, -7, smooth(shore, shore + 34, d));
    }
    if (kind === 'canyon') {
      const mesa = noise(x / 105 + 3, z / 105 + 8);
      const step = Math.floor(smooth(0.46, 0.68, mesa) * 4 + noise(x / 14, z / 14) * 0.45);
      return roadY - 1 + roll * 4 + step * 9 * smooth(34, 62, d);
    }
    // The docklands are one flat slab of paving that drops into the harbour.
    if (kind === 'city') return lerp(roadY - 0.5, -7, smooth(105, 120, d));
    if (kind === 'salt') return roadY - 0.5 + roll * 0.25;
    if (kind === 'forest') return roadY - 1.5 + roll * 8 + noise(x / 95, z / 95 + 4) * 30 * smooth(45, 150, d);
    if (kind === 'volcano') return roadY - 2 + roll * 7 + Math.pow(noise(x / 55 + 2, z / 55), 3) * 55 * smooth(34, 100, d);
    const peaks = Math.pow(noise(x / 120 + 5, z / 120), 2) * 70 + noise(x / 34, z / 34) * 9;
    return roadY - 3 + roll * 9 + peaks * smooth(55, 190, d);
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = x0 + c * CELL, z = z0 + r * CELL;
      let best = Infinity, roadY = 0;
      for (let i = 0; i < path.count; i += 2) {
        const s = path.samples[i];
        const d = (s.x - x) ** 2 + (s.z - z) ** 2;
        if (d < best) { best = d; roadY = s.y; }
      }
      const d = Math.sqrt(best);
      const flat = roadY - 0.45;
      heights[r * cols + c] = d < 17 ? flat : lerp(flat, landform(x, z, d, roadY), smooth(17, 46, d));
      distances[r * cols + c] = d;
    }
  }

  const position = [], color = [];
  const grass = theme.grass.map((hex) => new THREE.Color(hex));
  const rock = new THREE.Color(theme.rock), shore = new THREE.Color(theme.shore), tint = new THREE.Color();
  const vertex = (c, r) => [x0 + c * CELL, heights[r * cols + c], z0 + r * CELL];
  const face = (a, b, c) => {
    const y = (a[1] + b[1] + c[1]) / 3;
    const steep = Math.max(a[1], b[1], c[1]) - Math.min(a[1], b[1], c[1]);
    const patch = noise(a[0] / 31 + 40, a[2] / 31);
    tint.copy(grass[patch < 0.4 ? 2 : patch < 0.64 ? 0 : 1]);
    if (kind === 'coast' && y < 1.2) tint.copy(shore);
    if (kind === 'canyon' && steep > 2.6) tint.copy(rock).multiplyScalar(Math.floor(y / 3.2) % 2 ? 1.15 : 0.88);
    if (kind === 'snow' && steep > 4.2) tint.copy(rock);
    if (kind !== 'canyon' && kind !== 'snow' && steep > 4.5) tint.copy(rock);
    tint.multiplyScalar(0.95 + random() * 0.1);
    for (const p of [a, b, c]) {
      position.push(p[0], p[1], p[2]);
      color.push(tint.r, tint.g, tint.b);
    }
  };
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      face(vertex(c, r), vertex(c, r + 1), vertex(c + 1, r));
      face(vertex(c + 1, r), vertex(c, r + 1), vertex(c + 1, r + 1));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.computeVertexNormals();
  const group = new THREE.Group();
  const land = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  land.receiveShadow = true;
  group.add(land);

  if (theme.water !== null) {
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(4000, 4000),
      new THREE.MeshStandardMaterial({ color: theme.water, roughness: 0.28, metalness: 0.15 }),
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -0.9;
    group.add(sea);
  }

  const sample = (grid, x, z) => {
    const u = Math.min(cols - 1.001, Math.max(0, (x - x0) / CELL)), v = Math.min(rows - 1.001, Math.max(0, (z - z0) / CELL));
    const c = Math.floor(u), r = Math.floor(v), fu = u - c, fv = v - r;
    const top = lerp(grid[r * cols + c], grid[r * cols + c + 1], fu);
    const bottom = lerp(grid[(r + 1) * cols + c], grid[(r + 1) * cols + c + 1], fu);
    return lerp(top, bottom, fv);
  };

  return {
    group,
    heightAt: (x, z) => sample(heights, x, z),
    roadDistance: (x, z) => sample(distances, x, z),
    area: { x0, z0, width: (cols - 1) * CELL, depth: (rows - 1) * CELL },
  };
}
