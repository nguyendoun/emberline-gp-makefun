// Prints each circuit's length, tightest corner and the closest two separate stretches of road come.
import { TRACKS } from '../game/src/tracks/index.js';
import { buildPath, findCorners, speedProfile } from '../game/src/track/path.js';

for (const t of TRACKS) {
  const path = buildPath(t.points);
  let closest = Infinity, where = null;
  for (let i = 0; i < path.count; i++) {
    for (let j = i + 40; j < path.count; j++) {
      if (path.count - j + i < 40) continue;
      const a = path.samples[i], b = path.samples[j];
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      if (d < closest) { closest = d; where = [Math.round(a.x), Math.round(a.z), i, j]; }
    }
  }
  const radius = 1 / Math.max(...path.samples.map((c) => Math.abs(c.curve)));
  const v = speedProfile(path, 26 * t.grip, 40, 72);
  const lap = v.reduce((sum, s) => sum + path.step / s, 0);
  console.log(t.id, 'length', Math.round(path.length), 'minRadius', radius.toFixed(1), 'closest', closest.toFixed(1), where, 'corners', findCorners(path).length, 'ideal lap', lap.toFixed(1));
}
