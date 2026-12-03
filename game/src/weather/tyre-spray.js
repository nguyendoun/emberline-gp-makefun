import { createRandom } from '../core/random.js';

export function createTyreSpray(particles) {
	const random = createRandom(17);
	particles.addPool('spray', 700);

	return {
		throwUp(at, car) {
			const drag = car.speed * 0.45, jitter = () => random.range(-1.5, 1.5);
			particles.emit('spray', at, [Math.sin(car.course) * drag + jitter(), random.range(1.5, 4.5), Math.cos(car.course) * drag + jitter()], {
				color: 0xdcebfa, life: random.range(0.3, 0.55), from: 0.55, to: 3.35, alpha: 0.58 * Math.min(1, car.speed / 55), gravity: 9,
			});
		},
	};
}
