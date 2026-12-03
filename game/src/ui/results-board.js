import { formatTime, ordinal, hex } from '../core/math.js';
import { createStandingsBoard } from './standings-board.js';

export function createResultsBoard({ onAgain, onGarage }) {
	const root = document.getElementById('results');
	const find = (selector) => root.querySelector(selector);
	find('[data-again]').addEventListener('click', onAgain);
	find('[data-garage]').addEventListener('click', onGarage);
	const standings = createStandingsBoard(find('.cup'));

	return {
		hide() {
			root.hidden = true;
		},
		get open() {
			return !root.hidden;
		},
		show(race, table = null) {
			standings.show(table);
			find('[data-again]').firstChild.textContent = !table ? 'RACE AGAIN ' : table.next ? 'NEXT ROUND ' : 'NEW CUP ';
			const results = race.results(), { laps, topSpeed, spec } = race.player;
			const place = results.findIndex((r) => r.isPlayer) + 1, winner = results[0];
			const fastest = Math.min(...results.map((r) => r.best).filter(Number.isFinite));
			find('h2').textContent = place === 1 ? 'VICTORY!' : place <= 3 ? `PODIUM — ${ordinal(place).toUpperCase()}` : `FINISHED ${ordinal(place).toUpperCase()}`;
			find('p').textContent = `${table ? `Round ${table.after}/${table.rounds} · ` : ''}${race.track.name} · ${race.track.laps} laps · ${spec.name}`;
			find('tbody').innerHTML = results.map((r, i) => `
				<tr class="${r.isPlayer ? 'me' : ''}">
					<td>${i + 1}</td>
					<td><i style="background:${hex(r.paint)}"></i>${r.name}</td>
					<td>${r.car}</td>
					<td>${i ? `+${(r.time - winner.time).toFixed(2)} s` : formatTime(r.time)}</td>
					<td class="${r.best === fastest ? 'fastest' : ''}">${formatTime(r.best)}</td>
				</tr>`).join('');
			find('.laps').innerHTML = laps
				.map((t, i) => `<div class="${t === Math.min(...laps) ? 'best' : ''}"><small>YOUR LAP ${i + 1}</small>${formatTime(t)}</div>`).join('');
			const feats = [`top speed ${Math.round(topSpeed * 3.6)} km/h`];
			const tally = (n, word) => n && feats.push(`${n} ${word}${n === 1 ? '' : 's'}`);
			tally(race.overtakes, 'overtake');
			tally(race.driftBoosts, 'drift boost');
			find('.feats').textContent = feats.join(' · ');
			root.hidden = false;
		},
	};
}
