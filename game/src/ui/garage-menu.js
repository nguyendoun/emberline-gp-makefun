// The title screen: pick one of the circuits (drawn as their real shapes) and one of the cars,
// then start a single race or the Ember Cup.

import { TRACKS } from '../tracks/index.js';
import { CARS } from '../data/cars.js';
import { buildPath } from '../track/path.js';

function drawShape(canvas, track) {
  const g = canvas.getContext('2d');
  const path = buildPath(track.points);
  const { minX, maxX, minZ, maxZ } = path.bounds;
  const scale = Math.min((canvas.width - 14) / (maxX - minX), (canvas.height - 14) / (maxZ - minZ));
  const at = (s) => [canvas.width / 2 - (s.x - (minX + maxX) / 2) * scale, canvas.height / 2 - (s.z - (minZ + maxZ) / 2) * scale];
  g.beginPath();
  path.samples.forEach((s, i) => g[i ? 'lineTo' : 'moveTo'](...at(s)));
  g.closePath();
  g.lineWidth = 5;
  g.lineJoin = 'round';
  g.strokeStyle = '#ffffff';
  g.stroke();
  g.fillStyle = '#ffd23f';
  const [x, y] = at(path.samples[0]);
  g.fillRect(x - 3, y - 8, 6, 16);
  return path;
}

const STATS = ['SPEED', 'GRIP', 'WEIGHT', 'DRIFT'];
const bar = (value, i) => `<div class="stat"><small>${STATS[i]}</small>${'<b></b>'.repeat(value)}${'<u></u>'.repeat(5 - value)}</div>`;

export function createGarageMenu({ cup, onChange, onStart, onCup }) {
  const root = document.getElementById('menu');
  const trackRow = root.querySelector('.tracks');
  const carRow = root.querySelector('.cars');
  const cupButton = root.querySelector('.cupStart');
  const choice = { track: 0, car: 0 };

  TRACKS.forEach((track, i) => {
    const card = document.createElement('button');
    card.innerHTML = `<canvas width="150" height="96"></canvas><div><strong>${track.name}</strong><span>${track.tagline}</span></div>`;
    const path = drawShape(card.querySelector('canvas'), track);
    card.querySelector('span').textContent += ` · ${(path.length / 1000).toFixed(1)} km`;
    card.addEventListener('click', () => select('track', i));
    trackRow.append(card);
  });
  CARS.forEach((car, i) => {
    const card = document.createElement('button');
    card.innerHTML = `<strong><i style="background:#${car.paint.toString(16).padStart(6, '0')}"></i>${car.name}</strong><span>${car.tagline}</span>${car.bars.map(bar).join('')}`;
    card.addEventListener('click', () => select('car', i));
    carRow.append(card);
  });

  function mark() {
    [...trackRow.children].forEach((c, i) => c.classList.toggle('on', i === choice.track));
    [...carRow.children].forEach((c, i) => c.classList.toggle('on', i === choice.car));
    // A saved cup resumes in its own car; with another car picked the button starts afresh.
    const resume = cup.running && cup.round > 0 && cup.car === CARS[choice.car].id;
    cupButton.firstChild.textContent = resume ? `RESUME CUP ${cup.round + 1}/${cup.rounds} ` : cup.running && cup.round > 0 ? 'NEW EMBER CUP ' : 'EMBER CUP ';
  }

  function select(kind, index) {
    const count = kind === 'track' ? TRACKS.length : CARS.length;
    choice[kind] = (index + count) % count;
    mark();
    onChange(current());
  }

  const current = () => ({ track: TRACKS[choice.track], car: CARS[choice.car] });
  root.querySelector('.start').addEventListener('click', () => onStart(current()));
  cupButton.addEventListener('click', onCup);
  if (cup.running) choice.car = Math.max(0, CARS.findIndex((c) => c.id === cup.car));
  mark();

  return {
    current,
    show(visible) {
      root.hidden = !visible;
      mark();
    },
    pick(trackId, carId) {
      choice.track = Math.max(0, TRACKS.findIndex((t) => t.id === trackId));
      choice.car = Math.max(0, CARS.findIndex((c) => c.id === carId));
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
