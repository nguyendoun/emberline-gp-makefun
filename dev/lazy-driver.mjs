// Balance check: a player who only holds the gas, one who steers but never brakes, and one who
// drives properly. Braking early has to pay.
import { trackById, TRACKS } from '../game/src/tracks/index.js';
import { buildPath } from '../game/src/track/path.js';
import { createRace } from '../game/src/race/race-session.js';
import { angleDelta, clamp } from '../game/src/core/math.js';
import { createDriver, drive } from '../game/src/cars/rival-driver.js';
import { createRandom } from '../game/src/core/random.js';

const styles = {
  'gas only': () => ({ throttle: 1, brake: 0, steer: 0, drift: false }),
  'never brakes': (race) => {
    const { car } = race.player;
    const aim = race.path.pointAt(car.s + 10 + car.speed * 0.3, 0);
    const error = angleDelta(Math.atan2(aim.x - car.x, aim.z - car.z), car.heading);
    // Keyboard style: the key is either down or up.
    return { throttle: 1, brake: 0, steer: Math.abs(error) > 0.05 ? Math.sign(error) : 0, drift: false };
  },
  'sharp driver': null,
};

for (const track of TRACKS) {
  for (const [name, style] of Object.entries(styles)) {
    const path = buildPath(track.points);
    const race = createRace(track, path, 'kestrel', 5);
    const persona = { pace: 1.07, lane: 0, aggression: 0.7 };
    const sharp = createDriver(persona, race.player.car, path, track.grip, createRandom(3));
    let walls = 0;
    while (race.phase !== 'finished' && race.time < 400) {
      let command;
      if (style) command = style(race);
      else {
        command = drive(sharp, path, race.entries.map((e) => e.car), null, race.time, 1 / 120);
        race.player.car.paceTop = 1;
        race.player.car.paceAccel = 1;
        command.steer = clamp(command.steer, -1, 1);
      }
      if (race.phase === 'countdown') command = { throttle: race.time > -1 ? 1 : 0, brake: 0, steer: 0, drift: false };
      race.step(command, 1 / 120);
      for (const e of race.events.splice(0)) if (e.type === 'wall') walls++;
    }
    const results = race.results();
    console.log(track.id.padEnd(11), name.padEnd(13), 'P', results.findIndex((r) => r.isPlayer) + 1, 'time', race.time.toFixed(1), 'walls', walls);
  }
}
