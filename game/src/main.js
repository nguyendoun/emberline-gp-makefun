// Emberline GP: boots the renderer, runs the frame loop and moves between garage, race and results.

import * as THREE from 'three';
import { createInput } from './core/input.js';
import { createSession } from './session.js';
import { createChaseCamera } from './view/chase-camera.js';
import { createHud } from './ui/hud.js';
import { createGarageMenu } from './ui/garage-menu.js';
import { createResultsBoard } from './ui/results-board.js';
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

const input = createInput(canvas);
const session = createSession(renderer);
const rig = createChaseCamera();
const hud = createHud();
const sounds = createSounds();
const music = createMusic(sounds);
const streaks = createSpeedLines(document.getElementById('streaks'));
const menu = createGarageMenu({ onChange: preview, onStart: begin });
const results = createResultsBoard({ onAgain: () => begin(menu.current()), onGarage: toGarage });

let mode = 'garage';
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

function begin({ track, car }) {
  sounds.start();
  const race = session.load(track.id, car.id, { seed: 1 + Math.floor(Math.random() * 1000) });
  mode = 'race';
  setPaused(false);
  sinceFinish = 0;
  accumulator = 0;
  rig.reset();
  menu.show(false);
  results.hide();
  hud.show(true);
  hud.begin(race);
  music.play(track.theme);
  document.activeElement?.blur();
}

function togglePause() {
  paused = !paused;
  document.getElementById('paused').hidden = !paused;
  if (paused) music.stop();
  else music.play(session.track.theme);
}

function setPaused(value) {
  paused = value;
  document.getElementById('paused').hidden = !value;
}

function handleKeys() {
  for (const code of input.takePressed()) {
    sounds.start();
    if (code === 'KeyM') sounds.toggleMute();
    if (mode === 'garage') menu.key(code);
    else if (code === 'Escape') toGarage();
    else if (code === 'KeyR') begin(menu.current());
    else if (code === 'KeyC') rig.cycle();
    else if (code === 'KeyP' && !results.open) togglePause();
    else if (code === 'Enter' && results.open) begin(menu.current());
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

function render(dt) {
  const { race, view, circuit } = session;
  if (mode === 'garage') {
    const car = race.player.car;
    view.update(0, rig.camera);
    rig.frame(car, car.heading, { angle: 0.75 + Math.sin(clock * 0.25) * 0.35, distance: 12.5, height: 3.4, look: 0.9, fov: 42, shift: -3.1 });
  } else {
    view.update(dt, rig.camera);
    if (race.phase === 'finished' && sinceFinish > 1.2) {
      const car = race.player.car;
      rig.frame(car, car.heading, { angle: 0.7 + Math.sin(sinceFinish * 0.3) * 0.5, distance: 11, height: 3.2, look: 0.8, fov: 48, shift: -3.4 });
    } else if (race.phase === 'countdown' && race.time < -2.4) {
      // The start begins wide and swoops in behind the player's car.
      const car = race.player.car;
      const t = Math.min(1, (-2.4 - race.time) / 1.8);
      rig.frame(car, car.heading, { angle: Math.PI - t * 0.9, distance: 9.2 + t * 5, height: 3.9 + t * 2, look: 1.4, fov: 56 });
      rig.reset();
    } else {
      rig.chase(race.player.car, dt, clock);
    }
    streaks.draw(race.phase === 'finished' ? 0 : race.player.car.speed, race.player.car.boost > 0 && race.phase !== 'finished', session.track.theme === 'snow', dt);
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
      if (sinceFinish > 2.6 && !results.open) {
        results.show(session.race);
        document.getElementById('hud').hidden = true;
      }
    }
  }
  sounds.drive(mode === 'race' && !results.open && !paused ? session.race.player.car : null);
  render(paused ? 0 : dt);
  requestAnimationFrame(frame);
}

resize();

const query = new URLSearchParams(location.search);
if (query.has('photo')) {
  // Photo mode drives a real race to a chosen moment and holds it, for screenshots.
  const { stagePhoto } = await import('./photo/photo-mode.js');
  stagePhoto(query.get('photo'), { session, rig, hud, results, streaks, renderer, menu });
} else {
  toGarage();
  requestAnimationFrame(frame);
}
