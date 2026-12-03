// Photo mode (index.html?photo=name): runs the real race simulation, with the player's car on the
// same autopilot the rivals use, until a chosen moment, then holds that frame for a screenshot.

const STEP = 1 / 120;
const IDLE = { throttle: 0, brake: 0, steer: 0, drift: false };

const SCENES = {
  'final-lap': {
    track: 'lighthouse', car: 'kestrel', seed: 3, pace: 1.03,
    ready: (race) => race.time >= 91.6,
    camera: (rig, car) => rig.frame(car, car.course, { angle: Math.PI + 0.32, distance: 9.2, height: 4, look: 2.3, fov: 66 }),
  },
  grid: {
    track: 'redrock', car: 'bullock', seed: 3,
    ready: (race) => race.time > -1.1,
    camera: (rig, car) => rig.frame(car, car.heading, { angle: Math.PI - 0.3, distance: 13.5, height: 5.4, look: 1.7, fov: 62, shift: -2.2 }),
  },
  night: {
    track: 'frostpine', car: 'pipit', seed: 6, view: 1,
    ready: (race) => race.time >= 65.2,
  },
  flag: {
    track: 'redrock', car: 'kestrel', seed: 9,
    ready: (race) => race.phase === 'finished', linger: 0.55,
    camera: (rig, car) => rig.frame(car, car.heading, { angle: 0.17, distance: 13.5, height: 3.5, look: 3.2, fov: 60, shift: -5.4 }),
  },
};

/** A scene, with any of car, seed, pace or `at` (race time) overridden from the address. */
function sceneFor(name) {
  if (!SCENES[name]) return null;
  const query = new URLSearchParams(location.search);
  const scene = { ...SCENES[name] };
  if (query.has('car')) scene.car = query.get('car');
  for (const key of ['seed', 'pace']) if (query.has(key)) scene[key] = Number(query.get(key));
  if (query.has('at')) scene.ready = (race) => race.time >= Number(query.get('at'));
  return scene;
}

export function stagePhoto(name, { session, rig, hud, results, streaks, renderer, menu }) {
  const scene = sceneFor(name);
  if (!scene) {
    // Any other name shows the garage.
    menu.pick('lighthouse', 'kestrel');
    const race = session.load('lighthouse', 'kestrel');
    menu.show(true);
    rig.frame(race.player.car, race.player.car.heading, { angle: 0.75, distance: 12.5, height: 3.4, look: 0.9, fov: 42, shift: -3.1 });
    session.view.showcase();
    session.view.update(0, rig.camera);
    return hold(renderer, session, rig);
  }

  // Each scene keeps its own ghost, so the ghost lap shows as it does after a lap of real play.
  const race = session.load(scene.track, scene.car, { seed: scene.seed, autoPlayer: true, autoPace: scene.pace, ghostId: `photo-${name}` });
  hud.show(true);
  hud.begin(race);
  for (let i = 0; i < (scene.view ?? 0); i++) rig.cycle();

  const tick = () => {
    for (let k = 0; k < 2; k++) {
      race.step(IDLE, STEP);
      session.ghost.record(race);
      for (const event of race.events.splice(0)) hud.react(event);
    }
    session.view.update(STEP * 2, rig.camera);
    rig.chase(race.player.car, STEP * 2, race.time);
    hud.update(race, session.ghost, STEP * 2);
  };
  for (let frames = 0; frames < 60 * 400 && !scene.ready(race); frames++) tick();
  for (let linger = scene.linger ?? 0; linger > 0; linger -= STEP * 2) tick();

  const car = race.player.car;
  scene.camera?.(rig, car);
  session.view.update(0, rig.camera);
  if (race.phase === 'countdown') streaks.draw(0, false, false, 0);
  else streaks.draw(race.phase === 'finished' ? 0 : car.speed, car.boost > 0, scene.track === 'frostpine', 0.4);
  hud.update(race, session.ghost, 0);
  if (race.phase === 'finished') {
    hud.show(false);
    results.show(race);
  }
  document.body.dataset.moment = `${race.time.toFixed(1)}s P${race.player.position}`;
  return hold(renderer, session, rig);
}

/** Redraws the still scene for a few frames, then tells the screenshot script it is ready. */
function hold(renderer, session, rig) {
  let count = 0;
  const draw = () => {
    session.circuit.follow(rig.focus, rig.camera);
    renderer.render(session.circuit.scene, rig.camera);
    if (++count === 4) document.body.dataset.ready = 'yes';
    if (count < 8) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
