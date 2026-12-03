// Holds what is on screen: the built circuit, the race running on it and everything that watches it.

import { trackById } from './tracks/index.js';
import { buildPath } from './track/path.js';
import { buildCircuitScene } from './view/circuit-scene.js';
import { createRaceView } from './view/race-view.js';
import { createRace } from './race/race-session.js';
import { createGhost } from './race/ghost-lap.js';

export function createSession(renderer) {
	const session = {
		track: null, path: null, circuit: null, race: null, view: null, ghost: null,
		load(trackId, carId, seed = 7) {
			const track = trackById(trackId);
			session.view?.dispose();
			if (session.track !== track) {
				session.circuit?.dispose();
				session.track = track;
				session.path = buildPath(track.points);
				session.circuit = buildCircuitScene(renderer, track, session.path);
			}
			session.ghost = createGhost(track.id);
			session.race = createRace(track, session.path, carId, seed);
			session.view = createRaceView(session.circuit, session.race, track, session.ghost);
			return session.race;
		},
	};
	return session;
}
