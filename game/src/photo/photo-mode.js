// Photo mode (index.html?photo=name): runs the real race simulation, with the player's car on the
// same autopilot the rivals use, until a moment worth a picture, then holds that frame.

const STEP = 1 / 120;
const IDLE = { throttle: 0, brake: 0, steer: 0, drift: false };

/** Rivals between `near` and `far` metres up the road from the player. */
const ahead = (race, near, far) => race.entries.filter((e) => {
  const d = e.car.progress - race.player.car.progress;
  return !e.isPlayer && d > near && d < far;
}).length;

const SCENES = {
  battle: {
    track: 'lighthouse', car: 'stiletto', seed: 11, view: 0,
    ready: (race) => race.player.car.lap === 2 && race.player.car.drifting !== 0 && race.player.car.charge > 0.6 && ahead(race, 4, 30) >= 2,
  },
  headland: {
    track: 'lighthouse', car: 'pipit', seed: 2, pace: 1.03, view: 0,
    ready: (race) => race.time >= 53.8,
    camera: (rig, car) => rig.frame(car, car.course, { angle: Math.PI + 0.3, distance: 9.8, height: 3.7, look: 1.9, fov: 66 }),
  },
  grid: {
    track: 'redrock', car: 'bullock', seed: 3, view: 0,
    ready: (race) => race.time > -1.75,
    camera: (rig, car) => rig.frame(car, car.heading, { angle: Math.PI - 0.34, distance: 13.5, height: 5.2, look: 1.5, fov: 60, shift: 1.2 }),
  },
  night: {
    track: 'frostpine', car: 'pipit', seed: 5, view: 1,
    ready: (race) => race.player.car.lap >= 1 && race.player.car.drifting !== 0 && race.player.car.charge > 0.7 && ahead(race, 5, 34) >= 1,
  },
  flag: {
    track: 'redrock', car: 'kestrel', seed: 9, view: 0,
    ready: (race) => race.phase === 'finished', linger: 0.55,
    camera: (rig, car) => rig.frame(car, car.heading, { angle: 0.17, distance: 13.5, height: 3.5, look: 3.2, fov: 60, shift: -5.4 }),
  },
};

export function stagePhoto(name, { session, rig, hud, results, streaks, renderer, menu }) {
  const scene = SCENES[name];
  if (!scene) {
    menu.pick('lighthouse', 'kestrel');
    const race = session.load('lighthouse', 'kestrel');
    menu.show(true);
    rig.frame(race.player.car, race.player.car.heading, { angle: 0.75, distance: 12.5, height: 3.4, look: 0.9, fov: 42, shift: -3.1 });
    session.view.showcase();
    session.view.update(0, rig.camera);
    return hold(renderer, session, rig);
  }

  // A ghost from an earlier run on this circuit, so the ghost lap shows as it does in play.
  const race = session.load(scene.track, scene.car, { seed: scene.seed, autoPlayer: true, autoPace: scene.pace, ghostId: `photo-${name}` });
  hud.show(true);
  hud.begin(race);
  for (let i = 0; i < scene.view; i++) rig.cycle();

  let frames = 0;
  let linger = scene.linger ?? 0;
  const tick = () => {
    for (let k = 0; k < 2; k++) {
      race.step(IDLE, STEP);
      session.ghost.record(race);
      for (const event of race.events.splice(0)) hud.react(event);
    }
    session.view.update(STEP * 2, rig.camera);
    rig.chase(race.player.car, STEP * 2, race.time);
    hud.update(race, session.ghost, STEP * 2);
    frames++;
  };
  while (frames < 60 * 400 && !scene.ready(race)) tick();
  while (linger > 0) {
    tick();
    linger -= STEP * 2;
  }

  const car = race.player.car;
  scene.camera?.(rig, car);
  session.view.update(0, rig.camera);
  if (race.phase !== 'countdown') streaks.draw(race.phase === 'finished' ? 0 : car.speed, car.boost > 0, scene.track === 'frostpine', 0.4);
  else streaks.draw(0, false, false, 0);
  hud.update(race, session.ghost, 0);
  if (race.phase === 'finished') {
    hud.show(false);
    results.show(race);
  }
  document.body.dataset.moment = `${race.time.toFixed(1)}s P${race.player.position} frames ${frames}`;
  return hold(renderer, session, rig);
}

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
