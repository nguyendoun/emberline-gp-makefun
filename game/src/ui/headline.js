// The banner at the top: one line saying how the race stands right now, with short shouts for
// launches, boosts, overtakes and lap times.

import { formatTime, ordinal } from '../core/math.js';

const SHOUTS = {
  perfectStart: () => ['PERFECT LAUNCH!', 'throttle timed to the lights', 'good'],
  wheelspin: () => ['WHEELSPIN!', 'wait for the last lamp next time', 'bad'],
  blueBoost: () => ['DRIFT BOOST', 'blue sparks cashed in', 'cool'],
  goldBoost: () => ['GOLD DRIFT BOOST!', 'the long slide pays double', 'good'],
  overtake: (e) => [`OVERTAKE — NOW ${ordinal(e.position).toUpperCase()}`, e.name ? `you passed ${e.name}` : '', 'good'],
  lap: (e) => [`LAP TIME ${formatTime(e.lapTime)}`, 'chase your ghost', 'cool'],
  finalLap: (e) => ['FINAL LAP!', `last lap ${formatTime(e.lapTime)}`, 'hot'],
  wall: () => ['BARRIER SCRAPE', 'brake before the 50 board', 'bad'],
  recovered: () => ['BACK ON TRACK', 'pointed the right way again', 'cool'],
};

export function createHeadline(root) {
  const main = root.querySelector('strong');
  const sub = root.querySelector('span');
  let shout = null;
  let left = 0;

  function standing(race) {
    const me = race.player;
    const lap = Math.min(race.track.laps, Math.max(1, me.car.lap + 1));
    const last = lap === race.track.laps;
    const first = me.position === 1;
    const rival = race.order[first ? 1 : me.position - 2];
    const gap = Math.abs(race.gapTo(rival)).toFixed(1);
    const stage = last ? 'FINAL LAP' : `LAP ${lap} OF ${race.track.laps}`;
    const line = first ? `${stage} — LEADING BY ${gap} s` : `${stage} — ${gap} s BEHIND ${rival.name.toUpperCase()}`;
    let note = `${race.track.name} · ${me.spec.name} · ${ordinal(me.position)} of ${race.entries.length}`;
    if (race.track.weather === 'rain') note = 'RAIN RACE · wet grip, puddles and spray · brake early';
    const road = race.path.samples[me.car.index];
    if (Math.cos(me.car.heading - road.heading) < -0.35 && me.car.speed > 3) return ['WRONG WAY!', 'turn around, or wait to be set straight', 'bad'];
    if (me.car.draft > 0.3 && race.track.weather !== 'rain') note = 'IN THE SLIPSTREAM · pull out and pass';
    else if (me.car.drifting) note = 'DRIFTING · hold for gold sparks, release to boost';
    return [line, note, last ? 'hot' : 'plain'];
  }

  return {
    react(event) {
      if (!SHOUTS[event.type]) return;
      if (event.type === 'wall' && left > 0) return;
      shout = SHOUTS[event.type](event);
      left = event.type === 'overtake' ? 1.4 : 2.2;
    },
    clear() {
      left = 0;
    },
    update(race, dt) {
      left -= dt;
      let content;
      const kind = race.track.weather === 'rain' ? 'rain race' : race.track.night ? 'night race' : 'day race';
      if (race.phase === 'countdown') content = ['ON THE GRID — GAS ON LAMP FIVE', `${race.track.name} · ${kind} · ${race.track.laps} laps · you start ${ordinal(race.player.position)}`, 'plain'];
      else if (race.phase === 'finished') {
        const place = race.player.position;
        content = [place === 1 ? 'CHEQUERED FLAG — YOU WIN!' : `CHEQUERED FLAG — ${ordinal(place).toUpperCase()} PLACE`, `${race.track.name} · ${race.player.spec.name}`, 'good'];
      } else content = left > 0 ? shout : standing(race);
      main.textContent = content[0];
      sub.textContent = content[1];
      root.dataset.mood = content[2];
    },
  };
}
