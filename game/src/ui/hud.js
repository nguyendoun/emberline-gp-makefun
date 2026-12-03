import { createHeadline } from './headline.js';
import { createMinimap } from './minimap.js';
import { createCornerPanel } from './corner-panel.js';
import { formatTime, clamp, hex } from '../core/math.js';
import { lampsLit, FIELD } from '../race/race-session.js';
import { DRIFT_BLUE, DRIFT_GOLD } from '../cars/car-physics.js';

export function createHud() {
	const $ = (id) => document.getElementById(id);
	const text = (id, value) => ($(id).textContent = value);
	const root = $('hud');
	const headline = createHeadline($('headline'));
	const minimap = createMinimap($('minimap'));
	const dial = $('dial').getContext('2d');
	const corner = createCornerPanel($('corner'));
	const lamps = [...$('lights').querySelectorAll('i')];
	const rows = Array.from({ length: FIELD }, () => {
		const li = document.createElement('li');
		li.innerHTML = '<b></b><i></i><span></span><em></em>';
		$('tower').append(li);
		return [...li.children, li];
	});
	let towerClock = 0, goTimer = 0;

	function drawDial(car) {
		const cx = 160, cy = 118, r = 98, from = Math.PI * 0.78, sweep = Math.PI * 1.44;
		const fill = clamp(Math.abs(car.speed) / (car.spec.top * 1.28), 0, 1);
		const arc = (tint, part) => {
			dial.strokeStyle = tint;
			dial.beginPath();
			dial.arc(cx, cy, r, from, from + sweep * part);
			dial.stroke();
		};
		dial.clearRect(0, 0, 300, 200);
		dial.lineWidth = 14;
		arc('rgba(255,255,255,0.18)', 1);
		arc(car.boost > 0 ? '#4fd2ff' : fill > 0.72 ? '#ff5a36' : '#ffd23f', fill);
		dial.lineWidth = 3;
		dial.strokeStyle = '#ffffff';
		for (let i = 0; i <= 12; i++) {
			const cos = Math.cos(from + (sweep * i) / 12), sin = Math.sin(from + (sweep * i) / 12);
			dial.beginPath();
			dial.moveTo(cx + cos * (r - 12), cy + sin * (r - 12));
			dial.lineTo(cx + cos * (r - 20), cy + sin * (r - 20));
			dial.stroke();
		}
	}

	function tower(race) {
		race.order.forEach((entry, i) => {
			const [place, chip, name, gap, li] = rows[i];
			const seconds = entry.isPlayer ? 0 : race.gapTo(entry);
			place.textContent = i + 1;
			chip.style.background = hex(entry.paint);
			name.textContent = entry.name;
			gap.textContent = entry.isPlayer ? entry.spec.name : race.phase === 'countdown' ? '' : `${seconds > 0 ? '▲' : '▼'} ${Math.abs(seconds).toFixed(1)}`;
			li.className = entry.isPlayer ? 'me' : '';
		});
	}

	return {
		show(visible) {
			root.hidden = !visible;
		},
		begin(race) {
			minimap.setPath(race.path);
			text('trackName', race.track.name + (race.track.weather === 'rain' ? ' · RAIN' : race.track.night ? ' · NIGHT' : ''));
			corner.begin(race);
			headline.clear();
			towerClock = goTimer = 0;
		},
		react(event) {
			headline.react(event);
			if (event.type === 'go') goTimer = 1.1;
		},
		update(race, ghost, dt) {
			const me = race.player, { car } = me, { laps } = race.track;
			const counting = race.phase === 'countdown';
			const lapTime = counting ? 0 : race.time - me.lapStart;
			text('place', me.position);
			text('field', `/${race.entries.length}`);
			text('lap', `${clamp(car.lap + 1, 1, laps)}/${laps}`);
			text('clock', formatTime(counting ? 0 : me.finished ? me.finishTime : race.time));
			text('lapClock', formatTime(me.finished ? me.laps.at(-1) : lapTime));
			text('ghostTime', ghost.best ? formatTime(ghost.best.time) : 'set one');

			towerClock -= dt;
			if (towerClock <= 0) {
				tower(race);
				towerClock = 0.2;
			}
			headline.update(race, dt);
			corner.update(race);
			minimap.draw(race, ghost.at(lapTime));

			const kmh = Math.round(Math.abs(car.speed) * 3.6);
			text('speed', kmh);
			text('gear', car.speed < -0.5 ? 'R' : kmh < 3 ? 'N' : Math.min(6, 1 + Math.floor((Math.abs(car.speed) / car.spec.top) * 5.4)));
			drawDial(car);

			const meter = $('boost');
			const charging = car.drifting !== 0, burning = car.boost > 0 && !charging;
			const tier = car.charge >= DRIFT_GOLD ? 'gold' : car.charge >= DRIFT_BLUE ? 'blue' : 'none';
			meter.style.setProperty('--level', `${Math.round(clamp(charging ? car.charge / DRIFT_GOLD : car.boost / 1.5, 0, 1) * 100)}%`);
			meter.dataset.tier = burning ? 'burn' : tier;
			text('boostLabel', burning ? 'BOOSTING' : !charging ? 'DRIFT BOOST' : { gold: 'GOLD · RELEASE!', blue: 'BLUE · KEEP GOING', none: 'DRIFT CHARGING' }[tier]);
			$('draft').classList.toggle('on', car.draft > 0.15);

			goTimer -= dt;
			$('lights').hidden = !counting && goTimer <= 0;
			const lit = counting ? lampsLit(race.time) : 5;
			lamps.forEach((lamp, i) => (lamp.className = !counting ? 'green' : i < lit ? 'red' : ''));
			text('count', counting ? Math.max(1, Math.ceil(-race.time - 0.2)) : 'GO!');
			$('count').classList.toggle('go', !counting);
		},
	};
}
