import { createRandom } from '../core/random.js';
import { createFallingWeather } from '../weather/falling-weather.js';
import { clamp, smooth } from '../core/math.js';

export function createSpeedLines(canvas) {
	const g = canvas.getContext('2d');
	const random = createRandom(5);
	const streaks = Array.from({ length: 110 }, () => ({ angle: random() * Math.PI * 2, at: random(), len: random.range(0.5, 1.4), width: random.range(1, 3.4) }));
	const weatherFall = createFallingWeather();

	return {
		draw(speed, boosting, weather, dt) {
			const w = canvas.clientWidth, h = canvas.clientHeight;
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
			}
			g.clearRect(0, 0, w, h);
			weatherFall(g, w, h, weather, Math.abs(speed), dt);
			const force = clamp(smooth(30, 70, speed) + (boosting ? 0.6 : 0), 0, 1.3);
			if (force <= 0.02) return;
			const cx = w / 2, cy = h * 0.46, reach = Math.hypot(w, h) / 2;
			if (boosting) {
				const edge = g.createRadialGradient(cx, cy, reach * 0.45, cx, cy, reach);
				edge.addColorStop(0, 'rgba(40,150,255,0)');
				edge.addColorStop(1, 'rgba(60,170,255,0.5)');
				g.fillStyle = edge;
				g.fillRect(0, 0, w, h);
			}
			for (const s of streaks) {
				s.at = (s.at + dt * (0.9 + force * 1.5)) % 1;
				const near = (0.46 + s.at * 0.55) * reach, far = near + 0.16 * s.len * (0.4 + force) * reach;
				const cos = Math.cos(s.angle), sin = Math.sin(s.angle);
				g.strokeStyle = boosting ? `rgba(170,228,255,${0.65 * s.at + 0.2})` : `rgba(255,255,255,${0.55 * s.at * force})`;
				g.lineWidth = s.width * (0.5 + s.at);
				g.beginPath();
				g.moveTo(cx + cos * near, cy + sin * near);
				g.lineTo(cx + cos * far, cy + sin * far);
				g.stroke();
			}
		},
	};
}
