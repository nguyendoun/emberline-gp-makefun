// The Ember Cup table shown beside the race result: points so far and what this round added.

import { ordinal } from '../core/math.js';

const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;

export function createStandingsBoard(root) {
  return {
    show(table) {
      root.hidden = !table;
      if (!table) return;
      const done = table.after === table.rounds;
      const mine = table.rows.findIndex((r) => r.isPlayer);
      const lead = table.rows[0].points - table.rows[mine].points;
      root.querySelector('h3').textContent = done ? (mine === 0 ? 'EMBER CUP CHAMPION!' : `EMBER CUP: ${ordinal(mine + 1).toUpperCase()}`) : 'EMBER CUP STANDINGS';
      const gap = mine === 0 ? `you lead by ${table.rows[0].points - table.rows[1].points} pts` : `${lead} pts off the lead`;
      root.querySelector('p').textContent = `After round ${table.after} of ${table.rounds} · ${gap}`;
      root.querySelector('tbody').innerHTML = table.rows.map((r, i) => `
        <tr class="${r.isPlayer ? 'me' : ''}">
          <td>${i + 1}</td>
          <td><i style="background:${hex(r.paint)}"></i>${r.name}</td>
          <td>+${r.gain}</td>
          <td>${r.points}</td>
        </tr>`).join('');
      root.querySelector('small').textContent = done ? 'Every circuit raced.' : `NEXT: ${table.next.toUpperCase()}`;
    },
  };
}
