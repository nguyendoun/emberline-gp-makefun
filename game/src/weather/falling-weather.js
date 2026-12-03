import { createRandom } from '../core/random.js';

export function createFallingWeather() {
	const random = createRandom(8);
	const drops = Array.from({ length: 320 }, () => ({ x: random(), y: random(), size: random.range(0.5, 1.5), fall: random.range(0.6, 1.3) }));

	return function draw(g, w, h, weather, speed, dt) {
		if (weather === 'snow') {
			g.fillStyle = 'rgba(235,244,255,0.75)';
			for (const f of drops.slice(0, 170)) {
				f.y = (f.y + f.fall * 0.11 * dt) % 1;
				f.x = (f.x + 0.025 * dt) % 1;
				g.beginPath();
				g.arc(f.x * w, f.y * h, f.size * 1.9, 0, 7);
				g.fill();
			}
		}
		if (weather === 'rain') {
			const rush = Math.min(1, speed / 70);
			for (const f of drops) {
				f.y = (f.y + f.fall * 1.5 * dt) % 1;
				f.x = (f.x + 0.12 * dt) % 1;
				const x = f.x * w, y = f.y * h, len = 18 + f.size * 22;
				g.strokeStyle = `rgba(205,225,255,${0.16 + f.size * 0.2})`;
				g.lineWidth = f.size * 1.3;
				g.beginPath();
				g.moveTo(x, y);
				g.lineTo(x + (-0.16 + (f.x - 0.5) * rush * 1.1) * len, y + len);
				g.stroke();
			}
		}
	};
}
