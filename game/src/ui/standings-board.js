import { ordinal, hex } from '../core/math.js';

export function createStandingsBoard(root) {
	const find = (selector) => root.querySelector(selector);
	return {
		show(table) {
			root.hidden = !table;
			if (!table) return;
			const { rows } = table;
			const done = table.after === table.rounds, mine = rows.findIndex((r) => r.isPlayer);
			find('h3').textContent = !done ? 'EMBER CUP STANDINGS' : mine ? `EMBER CUP: ${ordinal(mine + 1).toUpperCase()}` : 'EMBER CUP CHAMPION!';
			const gap = mine ? `${rows[0].points - rows[mine].points} pts off the lead` : `you lead by ${rows[0].points - rows[1].points} pts`;
			find('p').textContent = `After round ${table.after} of ${table.rounds} · ${gap}`;
			find('tbody').innerHTML = rows.map((r, i) => `
				<tr class="${r.isPlayer ? 'me' : ''}">
					<td>${i + 1}</td>
					<td><i style="background:${hex(r.paint)}"></i>${r.name}</td>
					<td>+${r.gain}</td>
					<td>${r.points}</td>
				</tr>`).join('');
			find('small').textContent = done ? 'Every circuit raced.' : `NEXT: ${table.next.toUpperCase()}`;
		},
	};
}
