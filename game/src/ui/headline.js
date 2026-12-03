import { formatTime, ordinal } from '../core/math.js';

const SHOUTS = {
	perfectStart: () => ['PERFECT LAUNCH!', 'throttle timed to the lights', 'good'],
	wheelspin: () => ['WHEELSPIN!', 'wait for the last lamp next time', 'bad'],
	blueBoost: () => ['DRIFT BOOST', 'blue sparks cashed in', 'cool'],
	goldBoost: () => ['GOLD DRIFT BOOST!', 'the long slide pays double', 'good'],
	overtake: (e) => [`OVERTAKE — NOW ${ordinal(e.position).toUpperCase()}`, `you passed ${e.name}`, 'good'],
	lap: (e) => [`LAP TIME ${formatTime(e.lapTime)}`, 'chase your ghost', 'cool'],
	finalLap: (e) => ['FINAL LAP!', `last lap ${formatTime(e.lapTime)}`, 'hot'],
	wall: () => ['BARRIER SCRAPE', 'brake before the 50 board', 'bad'],
	recovered: () => ['BACK ON TRACK', 'pointed the right way again', 'cool'],
};

export function createHeadline(root) {
	const main = root.querySelector('strong'), sub = root.querySelector('span');
	let shout = null, left = 0;

	function standing(race) {
		const me = race.player, { car } = me, { laps, weather, name } = race.track;
		const road = race.path.samples[car.index];
		if (Math.cos(car.heading - road.heading) < -0.35 && car.speed > 3) return ['WRONG WAY!', 'turn around, or wait to be set straight', 'bad'];
		const lap = Math.min(laps, Math.max(1, car.lap + 1)), last = lap === laps, first = me.position === 1;
		const rival = race.order[first ? 1 : me.position - 2];
		const gap = Math.abs(race.gapTo(rival)).toFixed(1);
		const stage = ({ rain: 'RAIN: ', snow: 'SNOW: ' }[weather] ?? '') + (last ? 'FINAL LAP' : `LAP ${lap} OF ${laps}`);
		let note = `${name} · ${me.spec.name} · ${ordinal(me.position)} of ${race.entries.length}`;
		if (car.draft > 0.3 && weather !== 'rain') note = 'IN THE SLIPSTREAM · pull out and pass';
		else if (car.drifting) note = 'DRIFTING · hold for gold sparks, release to boost';
		else if (weather === 'rain') note = 'RAIN RACE · wet grip, puddles and spray · brake early';
		return [`${stage} — ${first ? `LEADING BY ${gap} s` : `${gap} s BEHIND ${rival.name.toUpperCase()}`}`, note, last ? 'hot' : 'plain'];
	}

	return {
		react(event) {
			if (!SHOUTS[event.type] || (event.type === 'wall' && left > 0)) return;
			shout = SHOUTS[event.type](event);
			left = event.type === 'overtake' ? 1.4 : 2.2;
		},
		clear() {
			left = 0;
		},
		update(race, dt) {
			left -= dt;
			const { track, player } = race;
			let content = left > 0 ? shout : standing(race);
			if (race.phase === 'countdown') {
				const kind = track.weather === 'rain' ? 'rain' : track.night ? 'night' : 'day';
				content = ['ON THE GRID — GAS ON LAMP FIVE', `${track.name} · ${kind} race · ${track.laps} laps · you start ${ordinal(player.position)}`, 'plain'];
			} else if (race.phase === 'finished') {
				const place = player.position;
				content = [`CHEQUERED FLAG — ${place === 1 ? 'YOU WIN!' : `${ordinal(place).toUpperCase()} PLACE`}`, `${track.name} · ${player.spec.name}`, 'good'];
			}
			[main.textContent, sub.textContent, root.dataset.mood] = content;
		},
	};
}
