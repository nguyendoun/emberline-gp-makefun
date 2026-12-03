// Holds what is on screen: the built circuit, the race running on it and everything that watches it.

import { trackById } from './tracks/index.js';
import { buildPath } from './track/path.js';
import { buildCircuitScene } from './view/circuit-scene.js';
import { createRaceView } from './view/race-view.js';
import { createRace } from './race/race-session.js';
import { createGhost } from './race/ghost-lap.js';

export function createSession(renderer) {
  let circuit = null;
  let builtFor = null;
  const session = {
    track: null, path: null, race: null, view: null, ghost: null,
    get circuit() { return circuit; },
    /** Lines a fresh field up on the grid, building the circuit first when it changed. */
    load(trackId, carId, { seed = 7, autoPlayer = false, autoPace, ghostId = trackId } = {}) {
      const track = trackById(trackId);
      session.view?.dispose();
      if (builtFor !== track.id) {
        circuit?.dispose();
        session.path = buildPath(track.points);
        circuit = buildCircuitScene(renderer, track, session.path);
        builtFor = track.id;
      }
      session.track = track;
      session.ghost = createGhost(ghostId);
      session.race = createRace(track, session.path, carId, seed, { autoPlayer, autoPace });
      session.view = createRaceView(circuit, session.race, track, session.ghost);
      return session.race;
    },
  };
  return session;
}
