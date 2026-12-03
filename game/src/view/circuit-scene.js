// Assembles one circuit as a 3D scene: sky, sun and shadows, land, road, landmarks and gantry.

import * as THREE from 'three';
import { THEMES } from '../data/themes.js';
import { buildRoad } from '../track/road-mesh.js';
import { buildTerrain } from '../track/terrain.js';
import { buildScenery } from '../track/scenery.js';
import { buildLandmarks } from '../track/landmarks.js';
import { buildGantry, buildGrandstand } from '../track/start-gantry.js';
import { buildSky } from './sky.js';

export function buildCircuitScene(renderer, track, path) {
  const theme = THEMES[track.theme];
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(theme.fog, theme.fogNear, theme.fogFar);
  const sky = buildSky(theme);
  scene.add(sky);

  // The sky also lights the paintwork, so cars pick up its colours.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const surround = new THREE.Scene();
  surround.add(buildSky(theme));
  const environment = pmrem.fromScene(surround, 0.02, 1, 2000);
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiPower));
  const sun = new THREE.DirectionalLight(theme.sunColor, theme.sunPower);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const frame = sun.shadow.camera;
  frame.left = frame.bottom = -55;
  frame.right = frame.top = 55;
  frame.near = 10;
  frame.far = 320;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.6;
  scene.add(sun, sun.target);
  const sunOffset = new THREE.Vector3(...theme.sunDir).normalize().multiplyScalar(150);

  // A soft fill from behind the camera keeps the backs of the cars bright against the road.
  const fill = new THREE.DirectionalLight(0xffffff, theme.fillPower);
  scene.add(fill, fill.target);

  const terrain = buildTerrain(path, theme, track.theme);
  const gantry = buildGantry(path, theme, track.name);
  scene.add(
    terrain.group,
    buildRoad(path, theme),
    buildScenery(path, terrain, theme, track.theme),
    buildLandmarks(path, terrain, track.theme),
    gantry.group,
    buildGrandstand(path, terrain),
  );

  return {
    scene,
    theme,
    terrain,
    gantry,
    environment: environment.texture,
    /** Keeps the shadow map and the sky centred on what the camera looks at. */
    follow(focus, camera) {
      sun.target.position.copy(focus);
      sun.position.copy(focus).add(sunOffset);
      sky.position.copy(camera.position);
      fill.position.copy(camera.position);
      fill.position.y += 6;
      fill.target.position.copy(focus);
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [].concat(o.material ?? [])) {
          m.map?.dispose();
          m.dispose();
        }
      });
      environment.dispose();
    },
  };
}
