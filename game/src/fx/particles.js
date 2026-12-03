import * as THREE from 'three';
import { puffTexture } from '../track/textures.js';
import { createRandom } from '../core/random.js';

export function createParticles(scene) {
	const random = createRandom(99);
	const pools = {};

	function addPool(name, count, additive = false) {
		pools[name] = Array.from({ length: count }, () => {
			const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
				map: puffTexture(), transparent: true, depthWrite: false, toneMapped: !additive,
				blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
			}));
			sprite.visible = false;
			scene.add(sprite);
			return { sprite, life: 0 };
		});
		pools[name].next = 0;
	}
	addPool('smoke', 260);
	addPool('sparks', 180, true);

	function emit(name, at, velocity, look) {
		const list = pools[name], p = list[list.next++ % list.length];
		Object.assign(p, { age: 0, gravity: 0, velocity }, look);
		p.sprite.position.set(at.x, at.y, at.z);
		p.sprite.material.color.set(look.color);
		p.sprite.material.opacity = look.alpha;
		p.sprite.scale.setScalar(look.from);
		p.sprite.visible = true;
	}

	return {
		addPool,
		emit,
		smoke(at, color = 0xe8e8ee, size = 1) {
			emit('smoke', at, [random.range(-1.2, 1.2), random.range(0.8, 2.2), random.range(-1.2, 1.2)],
				{ color, life: random.range(0.55, 0.95), from: 0.7 * size, to: 3.4 * size, alpha: 0.52 });
		},
		spark(at, color, speed = 8, size = 0.38) {
			emit('sparks', at, [random.range(-1, 1) * speed, random.range(0.2, 0.9) * speed, random.range(-1, 1) * speed],
				{ color, life: random.range(0.18, 0.4), from: size, to: size * 0.3, alpha: 1, gravity: 22 });
		},
		update(dt) {
			for (const list of Object.values(pools)) {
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
