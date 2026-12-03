// Every circuit in championship order.

import lighthouse from './lighthouse-bay.js';
import redrock from './redrock-gulch.js';
import amberwood from './amberwood-ring.js';
import stormbreak from './stormbreak-quay.js';
import cinder from './cinder-crater.js';
import frostpine from './frostpine-pass.js';
import neon from './neon-docklands.js';
import saltmirror from './saltmirror-flats.js';

export const TRACKS = [lighthouse, redrock, amberwood, stormbreak, cinder, saltmirror, frostpine, neon];

export const trackById = (id) => TRACKS.find((t) => t.id === id) ?? TRACKS[0];
