// Tyre smoke, dust, snow spray and the sparks of a scrape or a charged drift.

import * as THREE from 'three';
import { puffTexture } from '../track/textures.js';
import { createRandom } from '../core/random.js';

export function createParticles(scene) {
  const texture = puffTexture();
  const random = createRandom(99);
  const pool = (count, additive) => Array.from({ length: count }, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, transparent: true, depthWrite: false, toneMapped: !additive,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    }));
    sprite.visible = false;
    scene.add(sprite);
    return { sprite, life: 0 };
  });
  const smoke = pool(260, false), sparks = pool(180, true);
  let nextSmoke = 0, nextSpark = 0;

  function launch(p, at, velocity, look) {
    p.sprite.position.set(at.x, at.y, at.z);
    p.sprite.material.color.set(look.color);
    p.velocity = velocity;
    p.age = 0;
    p.life = look.life;
    p.from = look.from;
    p.to = look.to;
    p.alpha = look.alpha;
    p.gravity = look.gravity ?? 0;
    p.sprite.visible = true;
    p.sprite.scale.setScalar(look.from);
    p.sprite.material.opacity = look.alpha;
  }

  return {
    smoke(at, color = 0xe8e8ee, size = 1) {
      const p = smoke[nextSmoke++ % smoke.length];
      launch(p, at, [random.range(-1.2, 1.2), random.range(0.8, 2.2), random.range(-1.2, 1.2)],
        { color, life: random.range(0.55, 0.95), from: 0.7 * size, to: 3.4 * size, alpha: 0.52 });
    },
    spark(at, color, speed = 8, size = 0.38) {
      const p = sparks[nextSpark++ % sparks.length];
      launch(p, at, [random.range(-1, 1) * speed, random.range(0.2, 0.9) * speed, random.range(-1, 1) * speed],
        { color, life: random.range(0.18, 0.4), from: size, to: size * 0.3, alpha: 1, gravity: 22 });
    },
    update(dt) {
      for (const list of [smoke, sparks]) {
        for (const p of list) {
          if (p.life <= 0) continue;
          p.age += dt;
          const t = p.age / p.life;
          if (t >= 1) {
            p.life = 0;
            p.sprite.visible = false;
            continue;
          }
          p.velocity[1] -= p.gravity * dt;
          p.sprite.position.x += p.velocity[0] * dt;
          p.sprite.position.y += p.velocity[1] * dt;
          p.sprite.position.z += p.velocity[2] * dt;
          p.sprite.scale.setScalar(p.from + (p.to - p.from) * t);
          p.sprite.material.opacity = p.alpha * (1 - t);
        }
      }
    },
  };
}
