import { TRACKS } from '../tracks/index.js';
import { CARS } from '../data/cars.js';
import { buildPath } from '../track/path.js';
import { hex } from '../core/math.js';

function drawShape(canvas, path) {
	const g = canvas.getContext('2d');
	const { minX, maxX, minZ, maxZ } = path.bounds;
	const scale = Math.min((canvas.width - 14) / (maxX - minX), (canvas.height - 14) / (maxZ - minZ));
	const at = (s) => [canvas.width / 2 - (s.x - (minX + maxX) / 2) * scale, canvas.height / 2 - (s.z - (minZ + maxZ) / 2) * scale];
	g.beginPath();
	for (const s of path.samples) g.lineTo(...at(s));
	g.closePath();
	g.lineWidth = 5;
	g.lineJoin = 'round';
	g.strokeStyle = '#ffffff';
	g.stroke();
	g.fillStyle = '#ffd23f';
	const [x, y] = at(path.samples[0]);
	g.fillRect(x - 3, y - 8, 6, 16);
}

const STATS = ['SPEED', 'GRIP', 'WEIGHT', 'DRIFT'];
const bar = (value, i) => `<div class="stat"><small>${STATS[i]}</small>${'<b></b>'.repeat(value)}${'<u></u>'.repeat(5 - value)}</div>`;

export function createGarageMenu({ cup, onChange, onStart, onCup }) {
	const root = document.getElementById('menu');
	const rows = { track: root.querySelector('.tracks'), car: root.querySelector('.cars') };
	const lists = { track: TRACKS, car: CARS };
	const cupButton = root.querySelector('.cupStart');
	const choice = { track: 0, car: cup.running ? Math.max(0, CARS.findIndex((c) => c.id === cup.car)) : 0 };
	const current = () => ({ track: TRACKS[choice.track], car: CARS[choice.car] });

	function card(kind, i, html) {
		const button = document.createElement('button');
		button.innerHTML = html;
		button.addEventListener('click', () => select(kind, i));
		rows[kind].append(button);
		return button;
	}
	TRACKS.forEach((track, i) => {
		const path = buildPath(track.points);
		const button = card('track', i, `<canvas width="150" height="96"></canvas><div><strong>${track.name}</strong><span>${track.tagline} · ${(path.length / 1000).toFixed(1)} km</span></div>`);
		drawShape(button.firstChild, path);
	});
	CARS.forEach((car, i) => card('car', i, `<strong><i style="background:${hex(car.paint)}"></i>${car.name}</strong><span>${car.tagline}</span>${car.bars.map(bar).join('')}`));

	function mark() {
		for (const kind of ['track', 'car']) [...rows[kind].children].forEach((c, i) => c.classList.toggle('on', i === choice[kind]));
		const begun = cup.running && cup.round > 0;
		cupButton.firstChild.textContent = !begun ? 'EMBER CUP ' : cup.car === current().car.id ? `RESUME CUP ${cup.round + 1}/${cup.rounds} ` : 'NEW EMBER CUP ';
	}

	function select(kind, index) {
		const count = lists[kind].length;
		choice[kind] = (index + count) % count;
		mark();
		onChange(current());
	}

	root.querySelector('.start').addEventListener('click', () => onStart(current()));
	cupButton.addEventListener('click', onCup);
	mark();

	return {
		current,
		show(visible) {
			root.hidden = !visible;
			mark();
		},
		key(code) {
			if (code === 'ArrowLeft' || code === 'KeyA') select('car', choice.car - 1);
			if (code === 'ArrowRight' || code === 'KeyD') select('car', choice.car + 1);
			if (code === 'ArrowUp' || code === 'KeyW') select('track', choice.track - 1);
			if (code === 'ArrowDown' || code === 'KeyS') select('track', choice.track + 1);
			if (code === 'KeyE') onCup();
			if (code === 'Enter' || code === 'Space') onStart(current());
		},
	};
}
