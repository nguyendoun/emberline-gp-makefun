// The ghost: your best lap on each circuit, recorded ten times a second and replayed beside you.

import { angleDelta, lerp } from '../core/math.js';

const TICK = 0.1;
const key = (trackId) => `emberline.ghost.${trackId}`;

function load(trackId) {
  try {
    return JSON.parse(localStorage.getItem(key(trackId)));
  } catch {
    return null;
  }
}

export function createGhost(trackId) {
  let best = load(trackId);
  let tape = [];
  let lapStart = 0;

  return {
    get best() { return best; },
    record(race) {
      if (race.phase !== 'racing') return;
      const { car, lapStart: start } = race.player;
      if (start !== lapStart) {
        const time = start - lapStart;
        // A whole lap was taped: keep it when it beats the old one.
        if (tape.length > 50 && (!best || time < best.time)) {
          best = { time, tape };
          try { localStorage.setItem(key(trackId), JSON.stringify(best)); } catch { /* private window */ }
        }
        tape = [];
        lapStart = start;
      }
      const due = Math.floor((race.time - lapStart) / TICK);
      while (tape.length <= due) tape.push([+car.x.toFixed(2), +car.y.toFixed(2), +car.z.toFixed(2), +car.heading.toFixed(3)]);
    },
    /** Where the ghost is `lapTime` seconds into its lap, or null once it has finished. */
    at(lapTime) {
      if (!best) return null;
      const u = Math.max(0, lapTime / TICK), i = Math.floor(u);
      if (i + 1 >= best.tape.length) return null;
      const a = best.tape[i], b = best.tape[i + 1], f = u - i;
      return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), z: lerp(a[2], b[2], f), heading: a[3] + angleDelta(b[3], a[3]) * f };
    },
  };
}
