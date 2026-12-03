// The Ember Cup: every circuit in turn, points for each finish, saved between visits.

import { TRACKS } from '../tracks/index.js';

export const POINTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1, 0];
const SLOT = 'emberline.cup';

export function createChampionship() {
	let state = null;
	try {
		state = JSON.parse(localStorage.getItem(SLOT));
	} catch { /* nothing saved */ }
	const save = () => {
		try {
			localStorage.setItem(SLOT, JSON.stringify(state));
		} catch { /* private window */ }
	};

	return {
		get running() { return Boolean(state) && state.round < TRACKS.length; },
		get round() { return this.running ? state.round : 0; },
		get rounds() { return TRACKS.length; },
		get track() { return TRACKS[this.round]; },
		get car() { return state?.car; },
		start(carId) {
			state = { car: carId, round: 0, points: {} };
			save();
		},
		score(results) {
			const rows = results.map((r, place) => {
				const gain = POINTS[place] ?? 0;
				const points = (state.points[r.name] = (state.points[r.name] ?? 0) + gain);
				return { name: r.name, paint: r.paint, isPlayer: r.isPlayer, gain, points };
			});
			state.round++;
			save();
			rows.sort((a, b) => b.points - a.points || b.gain - a.gain);
			return { after: state.round, rounds: TRACKS.length, next: TRACKS[state.round]?.name, rows };
		},
	};
}
