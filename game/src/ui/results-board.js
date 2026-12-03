// The board after the flag: finishing order, times, best laps and what the player pulled off.

import { formatTime, ordinal } from '../core/math.js';
import { createStandingsBoard } from './standings-board.js';

const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;

export function createResultsBoard({ onAgain, onGarage }) {
  const root = document.getElementById('results');
  root.querySelector('[data-again]').addEventListener('click', onAgain);
  root.querySelector('[data-garage]').addEventListener('click', onGarage);
  const standings = createStandingsBoard(root.querySelector('.cup'));

  return {
    hide() {
      root.hidden = true;
    },
    get open() {
      return !root.hidden;
    },
    show(race, table = null) {
      standings.show(table);
      root.querySelector('[data-again]').firstChild.textContent = !table ? 'RACE AGAIN ' : table.next ? 'NEXT ROUND ' : 'NEW CUP ';
      const results = race.results();
      const place = results.findIndex((r) => r.isPlayer) + 1;
      const winner = results[0];
      const fastest = Math.min(...results.map((r) => r.best).filter(Number.isFinite));
      root.querySelector('h2').textContent = place === 1 ? 'VICTORY!' : place <= 3 ? `PODIUM — ${ordinal(place).toUpperCase()}` : `FINISHED ${ordinal(place).toUpperCase()}`;
      const round = table ? `Round ${table.after}/${table.rounds} · ` : '';
      root.querySelector('p').textContent = `${round}${race.track.name} · ${race.track.laps} laps · ${race.player.spec.name}`;
      root.querySelector('tbody').innerHTML = results.map((r, i) => `
        <tr class="${r.isPlayer ? 'me' : ''}">
          <td>${i + 1}</td>
          <td><i style="background:${hex(r.paint)}"></i>${r.name}</td>
          <td>${r.car}</td>
          <td>${i === 0 ? formatTime(winner.time) : `+${(r.time - winner.time).toFixed(2)} s`}</td>
          <td class="${r.best === fastest ? 'fastest' : ''}">${formatTime(r.best)}</td>
        </tr>`).join('');
      root.querySelector('.laps').innerHTML = race.player.laps
        .map((t, i) => `<div class="${t === Math.min(...race.player.laps) ? 'best' : ''}"><small>YOUR LAP ${i + 1}</small>${formatTime(t)}</div>`).join('');
      const feats = [`top speed ${Math.round(race.player.topSpeed * 3.6)} km/h`];
      const tally = (n, word) => n && feats.push(`${n} ${word}${n === 1 ? '' : 's'}`);
      tally(race.overtakes, 'overtake');
      tally(race.driftBoosts, 'drift boost');
      root.querySelector('.feats').textContent = feats.join(' · ');
      root.hidden = false;
    },
  };
}
