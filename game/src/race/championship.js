// The Ember Cup: every circuit in turn, points for each finish, saved between visits.

export const POINTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1, 0];
const SLOT = 'emberline.cup';

/** tracks: the circuits in the order the cup visits them. */
export function createChampionship(tracks) {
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
		rounds: tracks.length,
		get running() { return Boolean(state) && state.round < tracks.length; },
		get round() { return this.running ? state.round : 0; },
		get track() { return tracks[this.round]; },
		get car() { return state?.car; },
		start(carId) {
			state = { car: carId, round: 0, points: {} };
			save();
		},
		/** Adds one finishing order to the table and moves on to the next round. */
		score(results) {
			const rows = results.map((r, place) => {
				const gain = POINTS[place] ?? 0;
				const points = (state.points[r.name] = (state.points[r.name] ?? 0) + gain);
				return { name: r.name, paint: r.paint, isPlayer: r.isPlayer, gain, points };
			});
			state.round++;
			save();
			rows.sort((a, b) => b.points - a.points || b.gain - a.gain);
			return { after: state.round, rounds: tracks.length, next: tracks[state.round]?.name, rows };
		},
	};
}
