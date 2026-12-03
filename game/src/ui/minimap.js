import { hex } from '../core/math.js';

export function createMinimap(canvas) {
	const g = canvas.getContext('2d');
	let project = null, outline = null;

	const dot = (x, z, radius, tint) => {
		g.fillStyle = tint;
		g.beginPath();
		g.arc(...project(x, z), radius, 0, 7);
		g.fill();
	};

	return {
		setPath(path) {
			const { minX, maxX, minZ, maxZ } = path.bounds;
			const scale = Math.min((canvas.width - 32) / (maxX - minX), (canvas.height - 32) / (maxZ - minZ));
			project = (x, z) => [canvas.width / 2 - (x - (minX + maxX) / 2) * scale, canvas.height / 2 - (z - (minZ + maxZ) / 2) * scale];
			outline = new Path2D();
			for (const s of path.samples) outline.lineTo(...project(s.x, s.z));
			outline.closePath();
		},
		draw(race, ghostAt) {
			g.clearRect(0, 0, canvas.width, canvas.height);
			g.lineJoin = 'round';
			for (const [tint, width] of [['rgba(0,0,0,0.65)', 12], ['#f4f7fb', 6]]) {
				g.strokeStyle = tint;
				g.lineWidth = width;
				g.stroke(outline);
			}
			const start = race.path.samples[0];
			const [sx, sy] = project(start.x, start.z);
			for (let i = -2; i < 2; i++) {
				for (let k = 0; k < 2; k++) {
					g.fillStyle = (i + k) % 2 ? '#111' : '#ffd23f';
					g.fillRect(sx + k * 4 - 4, sy + i * 4, 4, 4);
				}
			}
			if (ghostAt) dot(ghostAt.x, ghostAt.z, 4, 'rgba(140,230,255,0.75)');
			g.strokeStyle = '#0a0d14';
			g.lineWidth = 2;
			for (const { car, paint, isPlayer } of [...race.entries.filter((e) => !e.isPlayer), race.player]) {
				dot(car.x, car.z, isPlayer ? 7 : 4.5, isPlayer ? '#ffe23a' : hex(paint));
				g.stroke();
			}
		},
	};
}
