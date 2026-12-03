// Emberline GP: boots the renderer, runs the frame loop and moves between garage, race, results
// and the rounds of the Ember Cup.

import * as THREE from 'three';
import { createChampionship } from './race/championship.js';
import { createSession } from './session.js';
import { createInput } from './core/input.js';
import { createChaseCamera } from './view/chase-camera.js';
import { createHud } from './ui/hud.js';
import { createGarageMenu } from './ui/garage-menu.js';
import { createResultsBoard } from './ui/results-board.js';
import { carById } from './data/cars.js';
import { createSounds } from './audio/car-sounds.js';
import { createMusic } from './audio/music.js';
import { createSpeedLines } from './fx/speed-lines.js';

const STEP = 1 / 120;
const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.02;

const query = new URLSearchParams(location.search);
// ?studio holds the game still so a script can drive it to a moment (see dev/studio.js).
const studio = query.has('studio');

const input = createInput(canvas);
const session = createSession(renderer);
const rig = createChaseCamera();
const hud = createHud();
const sounds = createSounds();
const music = createMusic(sounds);
const streaks = createSpeedLines(document.getElementById('streaks'));
const cup = createChampionship(studio ? 'emberline.studio' : undefined);
const menu = createGarageMenu({ cup, onChange: preview, onStart: (setup) => begin(setup), onCup: beginCup });
const results = createResultsBoard({ onAgain: again, onGarage: toGarage });

let mode = 'garage';
let setup = null;
let inCup = false;
let accumulator = 0;
let clock = 0;
let sinceFinish = 0;
let paused = false;

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  rig.camera.aspect = window.innerWidth / window.innerHeight;
  rig.camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
window.addEventListener('pointerdown', () => sounds.start());

function preview({ track, car }) {
  session.load(track.id, car.id);
  session.view.showcase();
  sounds.cue('select');
}

function toGarage() {
  mode = 'garage';
  setPaused(false);
  music.stop();
  results.hide();
  hud.show(false);
  preview(menu.current());
  menu.show(true);
}

function begin(choice, cupRound = false) {
  sounds.start();
  setup = choice;
  inCup = cupRound;
  const race = session.load(choice.track.id, choice.car.id, { seed: 1 + Math.floor(Math.random() * 1000) });
  mode = 'race';
  setPaused(false);
  sinceFinish = 0;
  accumulator = 0;
  rig.reset();
  menu.show(false);
  results.hide();
  hud.show(true);
  hud.begin(race);
  music.play(choice.track.land);
  document.activeElement?.blur();
}

function beginCup() {
  // From the garage, a different car than the saved cup's means a fresh cup.
  if (!cup.running || (mode === 'garage' && cup.car !== menu.current().car.id)) cup.start(menu.current().car.id);
  begin({ track: cup.track, car: carById(cup.car) }, true);
}

/** After the flag: the next cup round, or the same race again. A cup round restarted midway stays that round. */
function again() {
  if (inCup) beginCup();
  else begin(setup);
}

function setPaused(value) {
  paused = value;
  document.getElementById('paused').hidden = !value;
}

function togglePause() {
  setPaused(!paused);
  if (paused) music.stop();
  else music.play(session.track.land);
}

function handleKeys() {
  for (const code of input.takePressed()) {
    sounds.start();
    if (code === 'KeyM') sounds.toggleMute();
    if (mode === 'garage') menu.key(code);
    else if (code === 'Escape') toGarage();
    else if (code === 'KeyR') again();
    else if (code === 'KeyC') rig.cycle();
    else if (code === 'KeyP' && !results.open) togglePause();
    else if (code === 'Enter' && results.open) again();
  }
}

/** Advances the race by one fixed step and passes its events to the ears and the HUD. */
function advance(command) {
  const { race, ghost } = session;
  race.step(command, STEP);
  ghost.record(race);
  for (const event of race.events.splice(0)) {
    sounds.cue(event.type);
    hud.react(event);
  }
}

function showResults() {
  results.show(session.race, inCup ? cup.score(session.race.results()) : null);
  hud.show(false);
}

function render(dt) {
  const { race, view, circuit } = session;
  const car = race.player.car;
  if (mode === 'garage') {
    view.update(0, rig.camera);
    rig.frame(car, car.heading, { angle: 0.75 + Math.sin(clock * 0.25) * 0.35, distance: 12.5, height: 3.4, look: 0.9, fov: 42, shift: -3.1 });
    streaks.draw(0, false, session.track.weather, dt);
  } else {
    view.update(dt, rig.camera);
    if (race.phase === 'finished' && sinceFinish > 1.2) {
      rig.frame(car, car.heading, { angle: 0.7 + Math.sin(sinceFinish * 0.3) * 0.5, distance: 11, height: 3.2, look: 0.8, fov: 48, shift: -3.4 });
    } else if (race.phase === 'countdown' && race.time < -2.4) {
      // The start begins wide and swoops in behind the player's car.
      const t = Math.min(1, (-2.4 - race.time) / 1.8);
      rig.frame(car, car.heading, { angle: Math.PI - t * 0.9, distance: 9.2 + t * 5, height: 3.9 + t * 2, look: 1.4, fov: 56 });
      rig.reset();
    } else {
      rig.chase(car, dt, clock);
    }
    const done = race.phase === 'finished';
    streaks.draw(done ? 0 : car.speed, car.boost > 0 && !done, session.track.weather, dt);
    hud.update(race, session.ghost, dt);
  }
  circuit.follow(rig.focus, rig.camera);
  renderer.render(circuit.scene, rig.camera);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  clock += dt;
  handleKeys();
  if (mode === 'race' && !paused) {
    accumulator += dt;
    const command = input.command();
    while (accumulator >= STEP) {
      advance(command);
      accumulator -= STEP;
    }
    if (session.race.phase === 'finished') {
      sinceFinish += dt;
      if (sinceFinish > 2.6 && !results.open) showResults();
    }
  }
  sounds.drive(mode === 'race' && !results.open && !paused ? session.race.player.car : null);
  render(paused ? 0 : dt);
  requestAnimationFrame(frame);
}

resize();

if (studio) {
  window.emberline = { session, rig, hud, results, streaks, renderer, menu, cup };
} else {
  toGarage();
  requestAnimationFrame(frame);
}
