// Reads the road ahead for the player's car: the next corner, how far it is, the speed it can be
// taken at and whether it is already time to brake.

import { findCorners, speedProfile } from '../track/path.js';
import { clamp } from '../core/math.js';

export function createCoach(race) {
  const { path, track } = race;
  const { spec } = race.player;
  const profile = speedProfile(path, spec.grip * track.grip, spec.brake * (0.4 + 0.6 * track.grip) * 0.8, spec.top * 1.1);
  const corners = findCorners(path).map((c) => {
    let speed = Infinity;
    for (let i = c.start; i <= c.end; i++) speed = Math.min(speed, profile[path.wrap(i)]);
    const kind = c.radius < 27 ? 'HAIRPIN' : c.radius < 36 ? 'TIGHT' : 'FAST';
    return { ...c, speed, name: `${kind} ${c.side > 0 ? 'LEFT' : 'RIGHT'}` };
  });

  /** Where a racing driver would be across the road at sample i: leaning to the inside of bends. */
  const line = path.samples.map((_, i) => {
    let sum = 0;
    for (let k = -14; k <= 14; k++) sum += path.samples[path.wrap(i + k)].curve;
    return clamp((sum / 29) * 170, -4.6, 4.6);
  });

  return {
    profile,
    line,
    advise(car) {
      const here = car.index;
      let best = null, away = Infinity;
      for (const c of corners) {
        const to = here >= c.start && here <= c.end ? 0 : path.wrap(c.start - here);
        if (to < away) { away = to; best = c; }
      }
      if (!best) return null;
      const target = profile[path.wrap(here + Math.round(Math.max(0, car.speed) * 0.3 / path.step))];
      const distance = away * path.step;
      const near = distance < 150;
      const state = near && car.speed > target + 1.5 ? 'brake' : distance === 0 ? 'turn' : near && car.speed > best.speed + 3 ? 'ready' : 'go';
      return { corner: best, distance, state };
    },
  };
}
