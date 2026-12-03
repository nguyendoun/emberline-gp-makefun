// The screenshot studio, loaded by dev/shoot.mjs into index.html?studio. It runs the game's real
// race simulation with the player's car on the rivals' autopilot, looks for a good moment, plays
// the race up to it in the real view and holds that frame. Nothing is drawn that the game does not draw.

import { trackById, TRACKS } from '/src/tracks/index.js';
import { createRace } from '/src/race/race-session.js';
import { buildPath } from '/src/track/path.js';
import { createCoach } from '/src/coaching/corner-advice.js';
import { angleDelta } from '/src/core/math.js';
import { drive } from '/src/cars/rival-driver.js';

const STEP = 1 / 120;
const IDLE = { throttle: 0, brake: 0, steer: 0, drift: false };

/** Rivals just ahead of or beside the player, the closer to alongside the better. */
function company(race) {
  const me = race.player.car;
  let score = 0, close = 0;
  for (const e of race.entries) {
    if (e.isPlayer) continue;
    const dx = e.car.x - me.x, dz = e.car.z - me.z;
    const ahead = dx * Math.sin(me.course) + dz * Math.cos(me.course);
    const side = Math.abs(dx * Math.cos(me.course) - dz * Math.sin(me.course));
    if (ahead > -1.5 && ahead < 22 && side < 9) {
      score += ahead < 11 && side > 2.4 ? 3 : 1.5;
      if (Math.hypot(dx, dz) < 3.6) score -= 1;
      close++;
    } else if (Math.abs(ahead) < 3 && side < 6) score += 2;
  }
  // A car right on top of the camera hides the scene.
  for (const e of race.entries) {
    if (e.isPlayer) continue;
    const dx = e.car.x - me.x, dz = e.car.z - me.z;
    const ahead = dx * Math.sin(me.course) + dz * Math.cos(me.course);
    if (ahead < -2 && ahead > -11 && Math.hypot(dx, dz) < 11) score -= 5;
  }
  return { score, close };
}

/** 1 when a rival is running wheel to wheel with the player, just beside and level or a little ahead. */
function alongside(race) {
  const me = race.player.car;
  return race.entries.some((e) => {
    const dx = e.car.x - me.x, dz = e.car.z - me.z;
    const ahead = dx * Math.sin(me.course) + dz * Math.cos(me.course);
    const side = Math.abs(dx * Math.cos(me.course) - dz * Math.sin(me.course));
    return !e.isPlayer && ahead > 0 && ahead < 7 && side > 3 && side < 6.5;
  }) ? 1 : 0;
}

/** What reads as action in a still: a charged drift throwing sparks, a slipstream, rivals sliding or boosting ahead. */
function drama(race) {
  const me = race.player.car;
  let score = (me.drifting ? 3 : 0) + (me.drifting && me.charge > 0.6 ? 4 : 0) + (me.draft > 0.3 ? 1.5 : 0);
  for (const e of race.entries) {
    const dx = e.car.x - me.x, dz = e.car.z - me.z;
    const ahead = dx * Math.sin(me.course) + dz * Math.cos(me.course);
    const side = Math.abs(dx * Math.cos(me.course) - dz * Math.sin(me.course));
    if (!e.isPlayer && ahead > 4 && ahead < 30 && side < 10 && (e.car.drifting || e.car.boost > 0)) score += 2;
  }
  return score;
}

const SCENES = {
  // The cover: a late-race fight at Lighthouse Bay's headland hairpin.
  duel: {
    track: 'lighthouse', car: 'kestrel', seeds: 24, pace: 1.035, spot: [185, 135], reach: 75,
    score(race, coach) {
      const me = race.player.car;
      if (me.lap < 1 || me.scrape > 0 || me.offroad) return -99;
      // The lighthouse has to stand in the frame: ahead of the car and a little to one side.
      const at = race.path.pointAt(race.path.samples[race.path.nearest(265, 205)].s, -34);
      const bearing = angleDelta(Math.atan2(at.x - me.x, at.z - me.z), me.course + 0.2);
      if (Math.abs(bearing) > 0.5) return -99;
      const advice = coach.advise(me);
      return company(race).score + alongside(race) * 6 + drama(race) + (advice?.state === 'brake' ? 3 : 0) + (me.lap === 2 ? 4 : 0);
    },
    camera: { angle: Math.PI + 0.2, distance: 9.4, height: 4.1, look: 2.8, fov: 66 },
  },
  // The cover: out of a drift round the lighthouse hairpin with the boost burning and two rivals alongside.
  // The moment was found with slide?rank=2 below and is pinned here by its seed and time; the camera
  // stands low to the car's rear left and looks up, so the whole lighthouse stands in the frame.
  boost: {
    track: 'lighthouse', car: 'kestrel', pace: 1.035, seed: 19, at: 57.68,
    camera: { angle: 2.47, distance: 10.2, height: 3.4, look: 5.4, fov: 76 },
  },
  // A charged drift anywhere on Lighthouse Bay, with company: the search the cover's moment came from.
  slide: {
    track: 'lighthouse', car: 'kestrel', seeds: 24, pace: 1.035, spot: [240, 190], reach: 400,
    score(race) {
      const me = race.player.car;
      if (me.lap < 1 || me.scrape > 0 || me.offroad || !me.drifting || me.charge < 0.3) return -99;
      return company(race).score + alongside(race) * 4 + drama(race) + me.charge * 3 + (me.lap === 2 ? 4 : 0);
    },
    camera: { angle: Math.PI + 0.25, distance: 8.8, height: 3.6, look: 2.4, fov: 68 },
  },
  rain: {
    track: 'stormbreak', car: 'bullock', seeds: 14, pace: 1.06, crane: 0.44, reach: 28,
    score(race) {
      const me = race.player.car;
      // No boost: the banner then reads as the race stands, with its rain note.
      if (me.lap < 2 || me.scrape > 0 || me.offroad || me.boost > 0 || Math.abs(me.lateral) > 3.8) return -99;
      return company(race).score * 1.6 + alongside(race) * 4 + (me.drifting ? 4 : 0) + me.speed / 14 + (12 - race.player.position) / 3;
    },
    camera: { angle: Math.PI - 0.3, distance: 10.5, height: 4.2, look: 2.8, fov: 66 },
  },
  // A plain chase view at a given time, for looking over any circuit or car: look?track=neon&at=20
  look: { track: 'amberwood', car: 'pipit', seed: 3, at: 8, camera: { angle: Math.PI, distance: 9.2, height: 3.9, look: 1.8, fov: 66 } },
  start: {
    track: 'neon', car: 'halcyon', seeds: 1, at: -0.95,
    camera: { angle: Math.PI + 0.14, distance: 11, height: 5, look: 3.6, fov: 64, shift: 0.6 },
  },
  // The flag: the car just past the line, seen from ahead, with the result and the cup table at the sides.
  cup: { track: 'cinder', car: 'gecko', seeds: 16, luck: 4, pace: 1.1, finish: true, cup: true, camera: { angle: 0.1, distance: 11, height: 3, look: 2.6, fov: 54, shift: -1.7 } },
};

/** The player's car is driven by its own driver, the one that brings it home after the flag in the game. */
const autopilot = (race) => (race.phase === 'racing' ? drive(race.player.driver, race.path, race.entries.map((e) => e.car), null, race.time, STEP) : IDLE);
const paced = (race, scene) => {
  race.player.driver.persona.pace = scene.pace ?? 1.02;
  return race;
};
const make = (track, path, scene, seed) => paced(createRace(track, path, scene.car, seed), scene);

/** Plays seeds in the bare simulation and returns the seed and race time that score highest. */
function search(scene, track) {
  const path = buildPath(track.points);
  let best = { score: -Infinity, seed: scene.seed ?? 3, at: scene.at ?? 60 };
  if (scene.finish) return { ...best, seed: luckiest(track, path, scene, 1, scene.seeds).seed };
  if (!scene.score) return best;
  const anchor = scene.spot ? { x: scene.spot[0], z: scene.spot[1] } : path.pointAt(path.length * scene.crane - 27);
  // The best moment of each seed's race; rank picks among them, 0 being the best of all.
  const moments = [];
  for (let seed = 1; seed <= scene.seeds; seed++) {
    const race = make(track, path, scene, seed);
    const coach = createCoach(race);
    best = { score: -Infinity, seed, at: 60 };
    for (let n = 0; race.phase !== 'finished' && n < 40000; n++) {
      race.step(autopilot(race), STEP);
      race.events.length = 0;
      const me = race.player.car;
      if (n % 2 || Math.hypot(me.x - anchor.x, me.z - anchor.z) > scene.reach) continue;
      const score = scene.score(race, coach);
      if (score > best.score) best = { score, seed, at: race.time };
    }
    moments.push(best);
  }
  return moments.sort((a, b) => b.score - a.score)[scene.rank ?? 0];
}

/** Of the races with seeds from..from+tries-1, played whole in the bare simulation, the one the player finishes highest in. */
function luckiest(track, path, scene, from, tries) {
  let best = null;
  for (let seed = from; seed < from + tries; seed++) {
    const race = make(track, path, scene, seed);
    for (let n = 0; race.phase !== 'finished' && n < 60000; n++) {
      race.step(autopilot(race), STEP);
      race.events.length = 0;
    }
    if (!best || race.player.position < best.race.player.position) best = { seed, race };
  }
  return best;
}

/** Runs the cup rounds before this one in the bare simulation, so the table is a real one. */
function playEarlierRounds(cup, scene) {
  cup.start(scene.car);
  while (cup.track.id !== scene.track) {
    const track = cup.track;
    cup.score(luckiest(track, buildPath(track.points), scene, 11 + cup.round * 10, scene.luck ?? 1).race.results());
  }
}

export async function stage(name, overrides = {}) {
  const { session, rig, hud, results, streaks, renderer, menu, cup } = window.emberline;
  if (!SCENES[name]) {
    const track = trackById(overrides.track ?? TRACKS[0].id), car = overrides.car ?? 'kestrel';
    const race = session.load(track.id, car);
    menu.show(true);
    rig.frame(race.player.car, race.player.car.heading, { angle: 0.75, distance: 12.5, height: 3.4, look: 0.9, fov: 42, shift: -3.1 });
    session.view.showcase();
    session.view.update(0, rig.camera);
    return hold(renderer, session, rig);
  }
  const scene = { ...SCENES[name], ...overrides };
  // Camera settings can be overridden one by one: duel?height=3&fov=70
  scene.camera = { ...scene.camera };
  for (const key of ['angle', 'distance', 'height', 'look', 'fov', 'shift']) if (key in overrides) scene.camera[key] = overrides[key];
  const track = trackById(scene.track);
  if (scene.cup) playEarlierRounds(cup, scene);
  // A scene that names both its seed and its moment needs no search.
  const pinned = scene.seed !== undefined && scene.at !== undefined && !scene.finish;
  const found = pinned ? { score: 0 } : search(scene, track);
  if (scene.seed !== undefined) found.seed = scene.seed;
  if (scene.at !== undefined) found.at = scene.at;

  const race = paced(session.load(track.id, scene.car, found.seed), scene);
  hud.show(true);
  hud.begin(race);
  const tick = () => {
    for (let k = 0; k < 2; k++) {
      race.step(autopilot(race), STEP);
      session.ghost.record(race);
      for (const event of race.events.splice(0)) hud.react(event);
    }
    session.view.update(STEP * 2, rig.camera);
    rig.chase(race.player.car, STEP * 2, race.time);
    hud.update(race, session.ghost, STEP * 2);
  };
  const reached = () => (scene.finish ? race.phase === 'finished' : race.time >= found.at - 1e-6);
  for (let n = 0; n < 60 * 400 && !reached(); n++) tick();
  if (scene.finish) for (let n = 0; n < 62; n++) tick();

  const car = race.player.car;
  rig.frame(car, race.phase === 'racing' ? car.course : car.heading, scene.camera);
  session.view.update(0, rig.camera);
  const racing = race.phase === 'racing';
  streaks.draw(racing ? car.speed : 0, racing && car.boost > 0, track.weather, 0.4);
  // A whole second of HUD time, so the timing tower is redrawn for exactly this frame.
  hud.update(race, session.ghost, 0.25);
  if (race.phase === 'finished') {
    hud.show(false);
    results.show(race, scene.cup ? cup.score(race.results()) : null);
  }
  document.body.dataset.moment = `seed ${found.seed} time ${race.time.toFixed(2)} P${race.player.position} score ${found.score}`;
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
