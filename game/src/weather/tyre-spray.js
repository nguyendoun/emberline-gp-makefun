// The rooster tails of water a car throws up on a wet road.

import * as THREE from 'three';
import { puffTexture } from '../track/textures.js';
import { createRandom } from '../core/random.js';

export function createTyreSpray(scene) {
  const random = createRandom(17);
  const map = puffTexture();
  const drops = Array.from({ length: 700 }, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xdcebfa, transparent: true, depthWrite: false }));
    sprite.visible = false;
    scene.add(sprite);
    return { sprite, age: 1, life: 0, vx: 0, vy: 0, vz: 0 };
  });
  let next = 0;

  return {
    throwUp(at, car) {
      const d = drops[next++ % drops.length];
      const drag = car.speed * 0.45;
      d.sprite.position.set(at.x, at.y, at.z);
      d.vx = Math.sin(car.course) * drag + random.range(-1.5, 1.5);
      d.vz = Math.cos(car.course) * drag + random.range(-1.5, 1.5);
      d.vy = random.range(1.5, 4.5);
      d.age = 0;
      d.life = random.range(0.3, 0.55);
      d.strength = Math.min(1, car.speed / 55);
      d.sprite.visible = true;
    },
    update(dt) {
      for (const d of drops) {
        if (!d.sprite.visible) continue;
        d.age += dt;
        const t = d.age / d.life;
        if (t >= 1) {
          d.sprite.visible = false;
          continue;
        }
        d.vy -= 9 * dt;
        d.sprite.position.x += d.vx * dt;
        d.sprite.position.y = Math.max(0, d.sprite.position.y + d.vy * dt);
        d.sprite.position.z += d.vz * dt;
        d.sprite.scale.setScalar(0.55 + t * 2.8);
        d.sprite.material.opacity = 0.58 * d.strength * (1 - t);
      }
    },
  };
}
