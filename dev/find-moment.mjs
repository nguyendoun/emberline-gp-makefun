// Runs races without a browser to find lively moments for photo mode and to check the balance.
import { trackById, TRACKS } from '../game/src/data/tracks.js';
import { buildPath } from '../game/src/track/path.js';
import { createRace } from '../game/src/race/race-session.js';
import { CARS } from '../game/src/data/cars.js';

const idle = { throttle: 0, brake: 0, steer: 0, drift: false };

export function run(trackId, car, seed, watch) {
  const track = trackById(trackId), path = buildPath(track.points);
  const race = createRace(track, path, car, seed, { autoPlayer: true });
  const tally = { wall: 0, spreadSum: 0, samples: 0 };
  for (let step = 0; step < 120 * 200 && race.phase !== 'finished'; step++) {
    race.step(idle, 1 / 120);
    for (const e of race.events.splice(0)) if (e.type === 'wall') tally.wall++;
    if (step % 120 === 0 && race.time > 20) {
      const p = race.entries.map((e) => e.car.progress);
      tally.spreadSum += Math.max(...p) - Math.min(...p);
      tally.samples++;
    }
    if (watch && step % 12 === 0) watch(race, path);
  }
  return { race, tally };
}

const [mode] = process.argv.slice(2);
if (mode === 'balance') {
  for (const track of TRACKS) {
    for (const car of CARS) {
      const { race, tally } = run(track.id, car.id, 4);
      const results = race.results();
      console.log(track.id.padEnd(11), car.id.padEnd(9), 'P', results.findIndex((r) => r.isPlayer) + 1, 'laps', race.player.laps.map((t) => t.toFixed(1)).join(' '),
        'spread', Math.round(tally.spreadSum / tally.samples), 'm walls', tally.wall, 'winMargin', (results[7].time - results[0].time).toFixed(1));
    }
  }
}
