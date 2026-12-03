// A burst of paper over the finish line when the player takes the flag.

import * as THREE from 'three';
import { createRandom } from '../core/random.js';
import { ROAD_HALF } from '../track/path.js';

const COUNT = 520;
const TINTS = [0xffd23f, 0xff3b30, 0x2fbcff, 0x46f08a, 0xff6fb5, 0xffffff];

export function createConfetti(scene, start) {
  const random = createRandom(2026);
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), COUNT);
  mesh.frustumCulled = false;
  mesh.visible = false;
  const colour = new THREE.Color();
  const dummy = new THREE.Object3D();
  const pieces = Array.from({ length: COUNT }, (_, i) => {
    mesh.setColorAt(i, colour.set(TINTS[i % TINTS.length]));
    return {};
  });
  scene.add(mesh);
  let age = -1;

  function scatter(p, high) {
    const across = random.range(-ROAD_HALF - 3, ROAD_HALF + 3), along = random.range(-9, 26);
    p.x = start.x + start.lx * across + start.tx * along;
    p.z = start.z + start.lz * across + start.tz * along;
    p.y = start.y + (high ? random.range(2, 11) : random.range(8, 13));
    p.fall = random.range(1.2, 2.8);
    p.phase = random() * 6.28;
    p.turn = random.range(3, 9);
  }

  return {
    burst() {
      age = 0;
      mesh.visible = true;
      pieces.forEach((p) => scatter(p, true));
    },
    update(dt) {
      if (age < 0) return;
      age += dt;
      pieces.forEach((p, i) => {
        p.y -= p.fall * dt;
        if (p.y < start.y && age < 9) scatter(p, false);
        dummy.position.set(p.x + Math.sin(age * 2 + p.phase) * 0.5, p.y, p.z);
        dummy.rotation.set(age * p.turn + p.phase, p.phase, age * p.turn * 0.6);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
