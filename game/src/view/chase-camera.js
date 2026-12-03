import * as THREE from 'three';
import { angleDelta, clamp, damp, smooth } from '../core/math.js';

export const VIEWS = [
	{ name: 'Chase', back: 9.2, up: 3.9, ahead: 7, look: 1.5, fov: 58 },
	{ name: 'Close', back: 6.8, up: 2.7, ahead: 8, look: 1.5, fov: 64 },
	{ name: 'High', back: 16, up: 10, ahead: 9, look: 0.5, fov: 54 },
];

export function createChaseCamera() {
	const camera = new THREE.PerspectiveCamera(60, 16 / 10, 0.4, 3000);
	const focus = new THREE.Vector3(), aim = new THREE.Vector3();
	let yaw = null, view = 0, shake = 0;

	return {
		camera,
		focus,
		cycle() {
			view = (view + 1) % VIEWS.length;
		},
		reset() {
			yaw = null;
		},
		chase(car, dt, time) {
			const v = VIEWS[view], boost = car.boost > 0 ? 1 : 0;
			const want = car.course + angleDelta(car.heading, car.course) * 0.3;
			yaw = yaw === null ? want : yaw + angleDelta(want, yaw) * (1 - Math.exp(-6.5 * dt));
			const rush = smooth(20, 80, Math.abs(car.speed)) + boost * 0.4;
			const back = v.back + boost * 0.7;
			shake = damp(shake, (car.scrape > 0 ? 0.14 : 0) + (car.bump > 0.2 ? 0.2 : 0) + (car.offroad ? 0.05 : 0) + boost * 0.035, 12, dt);
			camera.position.set(
				car.x - Math.sin(yaw) * back + Math.sin(time * 71) * shake,
				car.y + v.up - rush * 0.25 + Math.sin(time * 93) * shake * 0.7,
				car.z - Math.cos(yaw) * back,
			);
			camera.lookAt(aim.set(car.x + Math.sin(yaw) * v.ahead, car.y + v.look, car.z + Math.cos(yaw) * v.ahead));
			camera.fov = damp(camera.fov, v.fov + clamp(rush, 0, 1.3) * 13, 5, Math.max(dt, 0.001));
			camera.updateProjectionMatrix();
			focus.set(car.x, car.y, car.z);
		},
		frame(at, heading, { angle = 0.6, distance = 12, height = 3.5, look = 1, fov = 45, shift = 0 } = {}) {
			const a = heading + angle;
			camera.position.set(at.x + Math.sin(a) * distance, at.y + height, at.z + Math.cos(a) * distance);
			camera.lookAt(aim.set(at.x + Math.cos(a) * shift, at.y + look, at.z - Math.sin(a) * shift));
			camera.fov = fov;
			camera.updateProjectionMatrix();
			focus.set(at.x, at.y, at.z);
		},
	};
}
