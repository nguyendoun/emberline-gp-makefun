import * as THREE from 'three';
import { buildRoad } from '../track/road-mesh.js';
import { buildTerrain } from '../track/terrain.js';
import { buildScenery } from '../track/scenery.js';
import { buildLandmarks } from '../track/landmarks.js';
import { buildGantry, buildGrandstand } from '../track/start-gantry.js';
import { disposeTree } from '../track/shapes.js';
import { buildSky } from './sky.js';

export function buildCircuitScene(renderer, track, path) {
	const { theme } = track;
	const scene = new THREE.Scene();
	scene.fog = new THREE.Fog(theme.fog, theme.fogNear, theme.fogFar);
	const sky = buildSky(theme);

	const pmrem = new THREE.PMREMGenerator(renderer);
	const environment = pmrem.fromScene(new THREE.Scene().add(buildSky(theme)), 0.02, 1, 2000);
	pmrem.dispose();

	const sun = new THREE.DirectionalLight(theme.sunColor, theme.sunPower);
	sun.castShadow = true;
	sun.shadow.mapSize.set(2048, 2048);
	Object.assign(sun.shadow.camera, { left: -55, bottom: -55, right: 55, top: 55, near: 10, far: 320 });
	sun.shadow.bias = -0.0005;
	sun.shadow.normalBias = 0.05;
	const sunOffset = new THREE.Vector3(...theme.sunDir).normalize().multiplyScalar(150);
	const fill = new THREE.DirectionalLight(0xffffff, theme.fillPower);

	const terrain = buildTerrain(path, theme, track.land);
	const gantry = buildGantry(path, theme, track.name);
	scene.add(
		sky, sun, sun.target, fill, fill.target,
		new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiPower),
		terrain.group,
		buildRoad(path, theme, track.weather === 'rain'),
		buildScenery(path, terrain, theme, track),
		buildLandmarks(path, terrain, track),
		gantry.group,
		buildGrandstand(path, terrain),
	);

	return {
		scene, theme, terrain, gantry,
		environment: environment.texture,
		follow(focus, camera) {
			sun.target.position.copy(focus);
			sun.position.copy(focus).add(sunOffset);
			sky.position.copy(camera.position);
			fill.position.copy(camera.position);
			fill.position.y += 6;
			fill.target.position.copy(focus);
		},
		dispose() {
			disposeTree(scene);
			environment.dispose();
		},
	};
}
