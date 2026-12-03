// Turns the player's car round mid-race and checks it is set straight again.
import { TRACKS } from '../game/src/tracks/index.js';
import { buildPath } from '../game/src/track/path.js';
import { createRace } from '../game/src/race/race-session.js';

const idle = { throttle: 0, brake: 0, steer: 0, drift: false };
const path = buildPath(TRACKS[0].points);
const race = createRace(TRACKS[0], path, 'kestrel', 2);
while (race.time < 3) race.step({ ...idle, throttle: 1 }, 1 / 120);
race.player.car.heading += Math.PI;
race.player.car.speed = 0;
race.events.length = 0;
let after = null;
for (let step = 0; step < 120 * 5 && after === null; step++) {
  race.step(idle, 1 / 120);
  if (race.events.splice(0).some((e) => e.type === 'recovered')) after = step / 120;
}
const road = path.samples[race.player.car.index];
console.log('recovered after', after?.toFixed(2), 's, facing forward', Math.cos(race.player.car.heading - road.heading) > 0.95);
