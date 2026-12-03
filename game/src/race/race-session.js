// One race from the grid to the flag: the countdown and launch, twelve cars stepping together,
// lap times, positions, time gaps and the events the HUD and sounds react to.

import { createCar, stepCar } from '../cars/car-physics.js';
import { resolveCollisions, draftAmount } from '../cars/collisions.js';
import { createDriver, drive } from '../cars/rival-driver.js';
import { CARS, carById } from '../data/cars.js';
import { RIVALS } from '../data/drivers.js';
import { createRandom } from '../core/random.js';

export const COUNTDOWN = 4.2;
export const LAMP_GAP = 0.75;
// Seconds before the green at which the fifth lamp lights: gas from then on is a perfect launch.
export const LAST_LAMP = COUNTDOWN - LAMP_GAP * 4;
export const lampsLit = (time) => Math.min(5, Math.floor((time + COUNTDOWN) / LAMP_GAP) + 1);
export const FIELD = RIVALS.length + 1;
const PLAYER_SLOT = 7;
/** Where a grid slot sits: metres behind the line (negative) and metres left of centre. */
export const gridSlot = (slot) => [-7 - slot * 5.5, slot % 2 ? -3.4 : 3.4];
const GATE = 15;
const CLEAR = 3.5;

export function createRace(track, path, carId, seed = 7, { autoPlayer = false, autoPace = 1.015 } = {}) {
  const random = createRandom(seed);
  const entries = [];
  const rivals = RIVALS.slice();
  for (let slot = 0; slot < FIELD; slot++) {
    const isPlayer = slot === PLAYER_SLOT;
    const persona = isPlayer
      ? { name: 'You', car: carId, paint: carById(carId).paint, pace: autoPace, lane: 0.1, aggression: 0.5 }
      : rivals.shift();
    const spec = CARS.find((c) => c.id === persona.car);
    const car = createCar(spec, path, ...gridSlot(slot));
    entries.push({
      name: persona.name, paint: persona.paint, spec, car, isPlayer,
      driver: createDriver(persona, car, path, track.grip, random),
      laps: [], lapStart: 0, lapsDone: car.lap, finished: false, finishTime: Infinity,
      stamps: [], position: slot + 1, topSpeed: 0,
    });
  }
  const player = entries[PLAYER_SLOT];
  const events = [];
  const race = {
    track, path, entries, player, events,
    time: -COUNTDOWN, phase: 'countdown', order: entries.slice(),
    gasSince: null, overtakes: 0, autoPlayer, driftBoosts: 0, bestLap: Infinity, lost: 0,
  };

  const emit = (type, data = {}) => events.push({ type, ...data });

  function launch(command) {
    if (command.throttle > 0 && race.gasSince === null) race.gasSince = race.time;
    if (command.throttle === 0) race.gasSince = null;
  }

  function judgeLaunch() {
    if (race.gasSince === null) return;
    if (race.gasSince >= -LAST_LAMP) {
      player.car.boost = 1.1;
      emit('perfectStart');
    } else if (race.gasSince < -LAST_LAMP - 0.3) {
      player.car.spin = 0.65;
      emit('wheelspin');
    }
  }

  function countLaps(entry) {
    const { car } = entry;
    if (car.lap <= entry.lapsDone) return;
    entry.lapsDone = car.lap;
    if (car.lap <= 0 || entry.finished) return;
    const lapTime = race.time - entry.lapStart;
    entry.lapStart = race.time;
    entry.laps.push(lapTime);
    race.bestLap = Math.min(race.bestLap, lapTime);
    if (car.lap >= track.laps) {
      entry.finished = true;
      entry.finishTime = race.time;
      if (entry.isPlayer) {
        race.phase = 'finished';
        emit('finish', { position: standings().indexOf(entry) + 1 });
      }
    } else if (entry.isPlayer) {
      emit(car.lap === track.laps - 1 ? 'finalLap' : 'lap', { lapTime });
    }
  }

  /** A pass counts once a rival who was clearly ahead is clearly behind, so side-by-side jostling does not. */
  function countOvertakes(position) {
    for (const rival of entries) {
      if (rival.isPlayer) continue;
      const lead = rival.car.progress - player.car.progress;
      if (lead > CLEAR) rival.ahead = true;
      else if (lead < -CLEAR && rival.ahead) {
        rival.ahead = false;
        if (race.time > 4) {
          race.overtakes++;
          emit('overtake', { position, name: rival.name });
        }
      }
    }
  }

  /** A player left facing backwards for a few seconds is set back on the road, pointing the right way. */
  function recover(dt) {
    const { car } = player;
    const road = path.samples[car.index];
    const backwards = Math.cos(car.heading - road.heading) < -0.35;
    race.lost = backwards && !player.finished ? race.lost + dt : 0;
    if (race.lost < 3) return;
    race.lost = 0;
    Object.assign(car, { x: road.x, z: road.z, heading: road.heading, course: road.heading, speed: 8, drifting: 0, charge: 0, boost: 0 });
    emit('recovered');
  }

  function standings() {
    return entries.slice().sort((a, b) => (a.finishTime - b.finishTime) || (b.car.progress - a.car.progress));
  }

  race.step = (command, dt) => {
    if (race.phase === 'countdown') {
      const before = race.time;
      race.time += dt;
      launch(command);
      for (const mark of [-3, -2, -1]) if (before < mark && race.time >= mark) emit('count', { value: -mark });
      if (race.time >= 0) {
        race.phase = 'racing';
        emit('go');
        if (!autoPlayer) judgeLaunch();
      }
      return;
    }
    race.time += dt;
    const cars = entries.map((e) => e.car);
    for (const entry of entries) {
      const { car } = entry;
      const piloted = entry.isPlayer && !autoPlayer && !entry.finished;
      let wish = command;
      if (!piloted) {
        wish = race.time < entry.driver.reaction && !entry.isPlayer
          ? { throttle: 0, brake: 0, steer: 0, drift: false }
          : drive(entry.driver, path, cars, entry.isPlayer ? null : player.car, race.time, dt);
        if (entry.finished) wish = { ...wish, throttle: car.speed < 28 ? wish.throttle : 0 };
      }
      car.draft = draftAmount(car, cars);
      stepCar(car, wish, path, track.grip, dt);
      entry.topSpeed = Math.max(entry.topSpeed, car.speed);
    }
    resolveCollisions(cars);
    recover(dt);
    for (const entry of entries) {
      countLaps(entry);
      const gate = Math.floor((entry.car.progress + path.length) / GATE);
      while (entry.stamps.length <= gate) entry.stamps.push(race.time);
      for (const type of entry.car.events.splice(0)) {
        if (entry.isPlayer) {
          if (type === 'blueBoost' || type === 'goldBoost') race.driftBoosts++;
          emit(type);
        }
      }
    }
    race.order = standings();
    const now = race.order.indexOf(player) + 1;
    if (!player.finished) countOvertakes(now);
    race.order.forEach((e, i) => { e.position = i + 1; });
  };

  /** Seconds between the player and another entry: positive when the other is ahead. */
  race.gapTo = (other) => {
    const [front, back] = other.car.progress > player.car.progress ? [other, player] : [player, other];
    const gate = Math.floor((back.car.progress + path.length) / GATE);
    const passed = front.stamps[gate];
    const gap = passed === undefined ? 0 : Math.max(0, race.time - passed);
    return front === other ? gap : -gap;
  };

  /** The finishing order, with estimated times for cars still out on the road. */
  race.results = () => standings().map((e) => {
    const left = track.laps * path.length - e.car.progress;
    return {
      name: e.name, car: e.spec.name, paint: e.paint, isPlayer: e.isPlayer,
      time: e.finished ? e.finishTime : race.time + Math.max(0, left) / 44,
      best: e.laps.length ? Math.min(...e.laps) : NaN,
    };
  }).sort((a, b) => a.time - b.time);

  race.order = standings();
  race.order.forEach((e, i) => { e.position = i + 1; });
  return race;
}
