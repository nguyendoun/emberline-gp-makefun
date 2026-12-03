import { angleDelta, lerp } from '../core/math.js';

const TICK = 0.1;

export function createGhost(trackId) {
	const slot = `emberline.ghost.${trackId}`;
	let best = null, tape = [], lapStart = 0;
	try {
		best = JSON.parse(localStorage.getItem(slot));
	} catch { /* nothing saved */ }

	return {
		get best() { return best; },
		record(race) {
			if (race.phase !== 'racing') return;
			const { car, lapStart: start } = race.player;
			if (start !== lapStart) {
				const time = start - lapStart;
				if (tape.length > 50 && (!best || time < best.time)) {
					best = { time, tape };
					try {
						localStorage.setItem(slot, JSON.stringify(best));
					} catch { /* private window */ }
				}
				tape = [];
				lapStart = start;
			}
			const due = Math.floor((race.time - lapStart) / TICK);
			while (tape.length <= due) tape.push([+car.x.toFixed(2), +car.y.toFixed(2), +car.z.toFixed(2), +car.heading.toFixed(3)]);
		},
		at(lapTime) {
			const u = Math.max(0, lapTime / TICK), i = Math.floor(u);
			if (!best || i + 1 >= best.tape.length) return null;
			const a = best.tape[i], b = best.tape[i + 1], f = u - i;
			return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), z: lerp(a[2], b[2], f), heading: a[3] + angleDelta(b[3], a[3]) * f };
		},
	};
}
