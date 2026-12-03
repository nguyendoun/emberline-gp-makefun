import * as THREE from 'three';
import { buildCar, nameTag } from '../cars/car-models.js';
import { DRIFT_BLUE, DRIFT_GOLD } from '../cars/car-physics.js';
import { createSkidMarks } from '../fx/skid-marks.js';
import { createParticles } from '../fx/particles.js';
import { createConfetti } from '../fx/confetti.js';
import { createTyreSpray } from '../weather/tyre-spray.js';
import { createBrakeGuide } from '../coaching/brake-guide.js';
import { COUNTDOWN, lampsLit } from '../race/race-session.js';
import { disposeTree } from '../track/shapes.js';
import { angleDelta, clamp, damp } from '../core/math.js';

export function createRaceView(circuit, race, track, ghost) {
	const { scene } = circuit;
	const added = new THREE.Group();
	scene.add(added);
	scene.environment = circuit.environment;

	const models = race.entries.map((entry) => {
		const model = buildCar(entry.spec, entry.paint, { headlights: Boolean(track.night) });
		if (!entry.isPlayer) model.group.add((model.tag = nameTag(entry.name, entry.paint)));
		added.add(model.group);
		return { ...model, roll: 0, spin: 0, swing: 0 };
	});
	const marker = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.65, 4), new THREE.MeshBasicMaterial({ color: 0xffe23a }));
	marker.rotation.x = Math.PI;
	const phantom = buildCar(race.player.spec, 0x9fe8ff, { ghost: true }).group;
	phantom.visible = false;

	const skids = createSkidMarks(track.night);
	const particles = createParticles(added);
	const confetti = createConfetti(added, race.path.samples[0]);
	const spray = track.weather === 'rain' ? createTyreSpray(particles) : null;
	const guide = createBrakeGuide(race);
	added.add(marker, phantom, skids.mesh, guide);
	let celebrated = false, emitClock = 0, solo = false;

	const wheelSpot = (car, side, back, lift) => ({
		x: car.x + Math.cos(car.heading) * side - Math.sin(car.heading) * back,
		y: car.y + lift,
		z: car.z - Math.sin(car.heading) * side - Math.cos(car.heading) * back,
	});

	function effects(car, i, puffNow) {
		const sliding = car.drifting !== 0 || (car.braking && car.speed > 30) || car.squeal > 0.5 || car.spin > 0;
		const gold = car.charge >= DRIFT_GOLD;
		for (const side of [-1, 1]) {
			skids.trace(`${i}:${side}`, sliding ? wheelSpot(car, side, 1.4, 0.13) : null);
			if (car.drifting && car.charge >= DRIFT_BLUE) particles.spark(wheelSpot(car, side * 1.15, 1.7, 0.35), gold ? 0xffa414 : 0x2fbcff, 6, gold ? 0.62 : 0.46);
			if (!puffNow) continue;
			if (sliding && Math.abs(car.speed) + car.spin * 40 > 12) particles.smoke(wheelSpot(car, side * 1.05, 1.8, 0.45), 0xe9e8ee, car.drifting ? 1 : 0.7);
			else if (car.offroad && Math.abs(car.speed) > 8) particles.smoke(wheelSpot(car, side * 1.05, 1.8, 0.3), track.theme.dust, 0.85);
			if (spray && car.speed > 16) spray.throwUp(wheelSpot(car, side * 1.05, 2.1, 0.4), car);
		}
		if (car.scrape > 0) {
			const c = race.path.samples[car.index];
			const at = { x: car.x + c.lx * car.scrapeSide * 1.25, y: car.y + 0.7, z: car.z + c.lz * car.scrapeSide * 1.25 };
			for (let k = 0; k < 7; k++) particles.spark(at, k % 3 ? 0xffb52e : 0xfff3c0, 12 + k, k ? 0.46 : 1.3);
		}
	}

	return {
		showcase() {
			solo = true;
			guide.removeFromParent();
			models.forEach((model, i) => (model.group.visible = race.entries[i].isPlayer));
		},
		update(dt, camera) {
			emitClock += dt;
			const puffNow = emitClock > 0.028;
			if (puffNow) emitClock = 0;
			race.entries.forEach(({ car }, i) => {
				const model = models[i], road = race.path.samples[car.index];
				model.group.position.set(car.x, car.y + 0.07, car.z);
				model.swing = damp(model.swing, car.drifting ? car.drifting * 0.2 + car.slip * 0.45 : 0, 9, dt);
				model.group.rotation.set(-Math.atan(road.slope) * Math.cos(angleDelta(car.heading, road.heading)), car.heading + model.swing, 0);
				const lean = clamp(car.steer * car.speed * 0.0021, -0.09, 0.09) + car.drifting * 0.05;
				model.roll = damp(model.roll, lean, 8, dt);
				const shake = car.offroad || car.scrape > 0 || car.spin > 0 ? Math.sin(race.time * 61 + i) * 0.035 : 0;
				model.body.rotation.set(car.braking ? 0.035 : car.boost > 0 ? -0.035 : 0, 0, model.roll + shake);
				model.spin += (car.speed + car.spin * 50) * dt;
				for (const w of model.wheels) w.mesh.rotation.x = model.spin / w.radius;
				for (const p of model.pivots) p.rotation.y = car.drifting ? -car.slip * 0.7 : car.steer * 0.38;
				model.brake.color.set(car.braking ? 0xff2a1c : 0x8a1210);
				model.flames.forEach((f, k) => {
					f.visible = car.boost > 0;
					f.scale.z = 0.75 + 0.35 * Math.abs(Math.sin(race.time * 37 + k * 2));
				});
				if (model.tag) {
					const d = camera.position.distanceTo(model.group.position);
					model.tag.visible = d > 17 && d < 70;
					if (!solo) model.group.visible = d > 7.4;
				}
				if (dt > 0) effects(car, i, puffNow);
			});

			const me = race.player.car;
			marker.position.set(me.x, me.y + 3 + Math.sin(race.time * 5) * 0.12, me.z);
			marker.rotation.y = race.time * 2.5;
			marker.visible = race.time > -COUNTDOWN && race.time < 2.5;

			const trace = race.phase === 'racing' ? ghost.at(race.time - race.player.lapStart) : null;
			phantom.visible = Boolean(trace) && Math.hypot(trace.x - me.x, trace.z - me.z) > 9;
			if (trace) {
				phantom.position.set(trace.x, trace.y + 0.07, trace.z);
				phantom.rotation.y = trace.heading;
			}

			const counting = race.phase === 'countdown';
			circuit.gantry.setLamps(counting ? lampsLit(race.time) : 0, !counting && race.time < 3);
			particles.update(dt);
			guide.visible = race.phase !== 'finished';
			if (race.phase === 'finished' && !celebrated) {
				celebrated = true;
				confetti.burst();
			}
			confetti.update(dt);
		},
		dispose() {
			scene.remove(added);
			disposeTree(added);
		},
	};
}
