// The in-race instruments, kept to the edges of the frame: position and lap, timing tower,
// minimap, speed dial, boost meter and the start lights.

import { createHeadline } from './headline.js';
import { createMinimap } from './minimap.js';
import { createCornerPanel } from './corner-panel.js';
import { formatTime, clamp } from '../core/math.js';
import { lampsLit, FIELD } from '../race/race-session.js';
import { DRIFT_BLUE, DRIFT_GOLD } from '../cars/car-physics.js';

const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;

export function createHud() {
  const $ = (id) => document.getElementById(id);
  const root = $('hud');
  const headline = createHeadline($('headline'));
  const minimap = createMinimap($('minimap'));
  const dial = $('dial').getContext('2d');
  const corner = createCornerPanel($('corner'));
  const rows = Array.from({ length: FIELD }, () => {
    const li = document.createElement('li');
    li.innerHTML = '<b></b><i></i><span></span><em></em>';
    $('tower').append(li);
    return [...li.children, li];
  });
  let towerClock = 0;
  let goTimer = 0;

  function drawDial(car) {
    const w = 300, h = 200, cx = 160, cy = 118, r = 98;
    dial.clearRect(0, 0, w, h);
    const from = Math.PI * 0.78, to = Math.PI * 2.22;
    const fill = clamp(Math.abs(car.speed) / (car.spec.top * 1.28), 0, 1);
    dial.lineCap = 'butt';
    dial.lineWidth = 14;
    dial.strokeStyle = 'rgba(255,255,255,0.18)';
    dial.beginPath();
    dial.arc(cx, cy, r, from, to);
    dial.stroke();
    dial.strokeStyle = car.boost > 0 ? '#4fd2ff' : fill > 0.72 ? '#ff5a36' : '#ffd23f';
    dial.beginPath();
    dial.arc(cx, cy, r, from, from + (to - from) * fill);
    dial.stroke();
    dial.lineWidth = 3;
    dial.strokeStyle = '#ffffff';
    for (let i = 0; i <= 12; i++) {
      const a = from + ((to - from) * i) / 12;
      dial.beginPath();
      dial.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
      dial.lineTo(cx + Math.cos(a) * (r - 20), cy + Math.sin(a) * (r - 20));
      dial.stroke();
    }
  }

  function tower(race) {
    race.order.forEach((entry, i) => {
      const [place, chip, name, gap, li] = rows[i];
      place.textContent = i + 1;
      chip.style.background = hex(entry.paint);
      name.textContent = entry.name;
      const seconds = entry.isPlayer ? 0 : race.gapTo(entry);
      if (entry.isPlayer) gap.textContent = entry.spec.name;
      else gap.textContent = race.phase === 'countdown' ? '' : `${seconds > 0 ? '▲' : '▼'} ${Math.abs(seconds).toFixed(1)}`;
      li.className = entry.isPlayer ? 'me' : '';
    });
  }

  return {
    show(visible) {
      root.hidden = !visible;
    },
    begin(race) {
      minimap.setPath(race.path);
      const sky = race.track.weather === 'rain' ? ' · RAIN' : race.track.night ? ' · NIGHT' : '';
      $('trackName').textContent = race.track.name + sky;
      corner.begin(race);
      headline.clear();
      towerClock = 0;
      goTimer = 0;
    },
    react(event) {
      headline.react(event);
      if (event.type === 'go') goTimer = 1.1;
    },
    update(race, ghost, dt) {
      const me = race.player;
      const { car } = me;
      const lap = Math.min(race.track.laps, Math.max(1, car.lap + 1));
      $('place').textContent = me.position;
      $('field').textContent = `/${race.entries.length}`;
      $('lap').textContent = `${lap}/${race.track.laps}`;
      const running = race.phase !== 'countdown';
      $('clock').textContent = formatTime(running ? (me.finished ? me.finishTime : race.time) : 0);
      $('lapClock').textContent = formatTime(running && !me.finished ? race.time - me.lapStart : me.laps.at(-1) ?? 0);
      $('ghostTime').textContent = ghost?.best ? formatTime(ghost.best.time) : 'set one';

      towerClock -= dt;
      if (towerClock <= 0) {
        tower(race);
        towerClock = 0.2;
      }
      headline.update(race, dt);
      corner.update(race);
      const lapTime = running ? race.time - me.lapStart : 0;
      minimap.draw(race, ghost?.at(lapTime));

      const kmh = Math.round(Math.abs(car.speed) * 3.6);
      $('speed').textContent = kmh;
      $('gear').textContent = car.speed < -0.5 ? 'R' : kmh < 3 ? 'N' : Math.min(6, 1 + Math.floor((Math.abs(car.speed) / car.spec.top) * 5.4));
      drawDial(car);

      // One bar for the drift charge while sliding, draining as the boost it bought burns.
      const meter = $('boost');
      const charging = car.drifting !== 0;
      const level = charging ? clamp(car.charge / DRIFT_GOLD, 0, 1) : clamp(car.boost / 1.5, 0, 1);
      meter.style.setProperty('--level', `${Math.round(level * 100)}%`);
      meter.dataset.tier = car.boost > 0 && !charging ? 'burn' : car.charge >= DRIFT_GOLD ? 'gold' : car.charge >= DRIFT_BLUE ? 'blue' : 'none';
      $('boostLabel').textContent = car.boost > 0 && !charging ? 'BOOSTING' : charging ? (car.charge >= DRIFT_GOLD ? 'GOLD · RELEASE!' : car.charge >= DRIFT_BLUE ? 'BLUE · KEEP GOING' : 'DRIFT CHARGING') : 'DRIFT BOOST';
      $('draft').classList.toggle('on', car.draft > 0.15);

      goTimer -= dt;
      const lights = $('lights');
      const counting = race.phase === 'countdown';
      lights.hidden = !counting && goTimer <= 0;
      if (!lights.hidden) {
        const lit = counting ? lampsLit(race.time) : 5;
        [...lights.querySelectorAll('i')].forEach((lamp, i) => (lamp.className = !counting ? 'green' : i < lit ? 'red' : ''));
        $('count').textContent = counting ? Math.max(1, Math.ceil(-race.time - 0.2)) : 'GO!';
        $('count').classList.toggle('go', !counting);
      }
    },
  };
}
