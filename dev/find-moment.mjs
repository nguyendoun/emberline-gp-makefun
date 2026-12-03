// Runs races without a browser to find lively moments for photo mode and to check the balance.
import { trackById, TRACKS } from '../game/src/data/tracks.js';
import { buildPath } from '../game/src/track/path.js';
import { createRace } from '../game/src/race/race-session.js';
import { CARS } from '../game/src/data/cars.js';

const idle = { throttle: 0, brake: 0, steer: 0, drift: false };

export function run(trackId, car, seed, watch, autoPace) {
  const track = trackById(trackId), path = buildPath(track.points);
  const race = createRace(track, path, car, seed, { autoPlayer: true, autoPace });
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
if (mode === 'cover') {
  // The headland: a drift on the final lap with rivals just ahead and the lighthouse in view.
  const found = [];
  for (const car of ['kestrel', 'stiletto', 'pipit', 'bullock']) {
    for (const [seed, pace] of [1, 2, 3, 4, 5].flatMap((s) => [1.03, 1.045, 1.06].map((p) => [s, p]))) {
      run('lighthouse', car, seed, (race) => {
        const me = race.player.car;
        if (me.lap < 1 || me.speed < 20 || me.drifting === 0 || me.charge < 0.25) return;
        const dx = 229 - me.x, dz = 194 - me.z, d = Math.hypot(dx, dz);
        let angle = Math.atan2(dx, dz) - me.course;
        angle = Math.atan2(Math.sin(angle), Math.cos(angle));
        const near = race.entries.filter((e) => !e.isPlayer && e.car.progress - me.progress > 5 && e.car.progress - me.progress < 32).length;
        if (Math.abs(angle) < 1.25 && d > 45 && d < 240 && near >= 1) found.push({ car, seed, pace, time: +race.time.toFixed(2), pos: race.player.position, near, d: Math.round(d), angle: +angle.toFixed(2), kmh: Math.round(me.speed * 3.6), drift: me.drifting, charge: +me.charge.toFixed(2) });
      }, pace);
    }
  }
  found.sort((a, b) => a.pos - b.pos || b.near - a.near);
  const seen = new Set();
  for (const f of found.filter((x) => !seen.has(x.car + x.seed + x.pace) && seen.add(x.car + x.seed + x.pace)).slice(0, 16)) console.log(JSON.stringify(f));
}
if (mode === 'pack') {
  // The cover: final lap, sliding or boosting, with as many rivals just up the road as possible.
  const best = [];
  for (const car of ['kestrel', 'stiletto', 'pipit', 'bullock']) {
    for (const [seed, pace] of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap((s) => [1.015, 1.03, 1.045].map((p) => [s, p]))) {
      let top = null;
      run('lighthouse', car, seed, (race) => {
        const me = race.player.car;
        if (me.lap !== 2 || me.speed < 20 || (me.drifting === 0 && me.boost === 0)) return;
        const gaps = race.entries.filter((e) => !e.isPlayer).map((e) => e.car.progress - me.progress);
        const near = gaps.filter((g) => g > 3.5 && g < 22).length;
        const far = gaps.filter((g) => g >= 22 && g < 48).length;
        const dx = 229 - me.x, dz = 194 - me.z, d = Math.hypot(dx, dz);
        let angle = Math.atan2(dx, dz) - me.course;
        angle = Math.atan2(Math.sin(angle), Math.cos(angle));
        const lighthouse = Math.abs(angle) < 0.6 && d > 90 && d < 300;
        if (!lighthouse) return;
        const score = near * 4 + far * 2 + (me.drifting ? Math.min(me.charge, 1.4) * 4 : 1);
        if (!top || score > top.score) top = { car, seed, pace, time: +race.time.toFixed(2), score: +score.toFixed(1), pos: race.player.position, near, far, lighthouse, angle: +angle.toFixed(2), d: Math.round(d), drift: me.drifting, charge: +me.charge.toFixed(2), boost: +me.boost.toFixed(1), kmh: Math.round(me.speed * 3.6) };
      }, pace);
      if (top) best.push(top);
    }
  }
  best.sort((a, b) => b.score - a.score);
  for (const f of best.slice(0, 14)) console.log(JSON.stringify(f));
}

if (mode === 'night') {
  const best = [];
  for (const car of ['pipit', 'stiletto', 'kestrel']) {
    for (let seed = 1; seed <= 8; seed++) {
      let top = null;
      run('frostpine', car, seed, (race) => {
        const me = race.player.car;
        if (me.lap < 1 || me.drifting === 0 || me.charge < 0.5) return;
        const gaps = race.entries.filter((e) => !e.isPlayer).map((e) => e.car.progress - me.progress);
        const near = gaps.filter((g) => g > 4 && g < 32).length;
        const score = near * 3 + gaps.filter((g) => g >= 32 && g < 70).length + Math.min(me.charge, 1.6) * 4 + (race.player.position <= 4 ? 2 : 0);
        if (!top || score > top.score) top = { car, seed, time: +race.time.toFixed(2), score: +score.toFixed(1), pos: race.player.position, near, lap: me.lap, charge: +me.charge.toFixed(2), s: Math.round(me.s) };
      });
      if (top) best.push(top);
    }
  }
  best.sort((a, b) => b.score - a.score);
  for (const f of best.slice(0, 8)) console.log(JSON.stringify(f));
}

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
