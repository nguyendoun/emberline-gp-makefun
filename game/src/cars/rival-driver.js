// A rival's brain: hold a line, brake for corners, drift, pass, and keep the field close.

import { clamp, damp, angleDelta } from '../core/math.js';
import { speedProfile } from '../track/path.js';

export function createDriver(persona, car, path, trackGrip, random) {
	const profile = speedProfile(path, car.spec.grip * trackGrip, car.spec.brake * (0.4 + 0.6 * trackGrip) * 0.7, car.spec.top * 1.3);
	return { persona, car, profile, lane: car.lateral, wander: random() * 6, boostWait: random.range(5, 12), reaction: random.range(0.05, 0.35) };
}

export function drive(driver, path, cars, leader, time, dt) {
	const { car, persona, profile } = driver;
	const curveAt = (ahead) => path.samples[path.wrap(car.index + ahead)].curve;
	const corner = clamp(curveAt(14) * 55, -1, 1);
	let wanted = persona.lane * 3.6 * (1 - Math.abs(corner)) + corner * 4.3 + Math.sin(time * 0.5 + driver.wander) * 0.8;

	for (const other of cars) {
		const ahead = other.progress - car.progress;
		if (ahead > 0.5 && ahead < 6 + Math.abs(car.speed) * 0.25 && Math.abs(other.lateral - wanted) < 3.6 - persona.aggression) {
			wanted = other.lateral + (other.lateral > 0 ? -4.2 : 4.2);
		}
	}
	driver.lane = damp(driver.lane, clamp(wanted, -5.8, 5.8), 2.6, dt);

	const aim = path.pointAt(car.s + 9 + Math.abs(car.speed) * 0.3, driver.lane);
	const error = angleDelta(Math.atan2(aim.x - car.x, aim.z - car.z), car.drifting ? car.course : car.heading);
	let steer = clamp(error * 3.4, -1, 1);

	const gap = leader ? car.progress - leader.progress : 0;
	const band = clamp(-gap / 105, -1, 1);
	const wait = 1 - clamp((gap - 220) / 400, 0, 1) * 0.22;
	car.paceTop = persona.pace * (1 + band * (band > 0 ? 0.19 : 0.075)) * wait;
	car.paceAccel = 1 + band * (band > 0 ? 0.4 : 0.1);
	const nerve = persona.pace * (1 + band * (band > 0 ? 0.085 : 0.045));
	const target = profile[path.wrap(car.index + Math.round(Math.abs(car.speed) * 0.09))] * nerve * wait;

	const drift = Math.abs(curveAt(6)) > 0.02 && Math.abs(curveAt(0)) > 0.012 && Math.abs(car.lateral) < 6.5 && car.speed > 21;
	if (drift && car.drifting) steer = clamp(error * 3 * car.drifting, -0.9, 1) * car.drifting;

	driver.boostWait -= dt;
	if (driver.boostWait < 0 && Math.abs(corner) < 0.2 && gap < -12) {
		car.boost = 0.8;
		driver.boostWait = 7 + persona.aggression * 6;
	}
	return { throttle: car.speed < target ? 1 : 0, brake: car.speed > target + 2.5 ? 1 : 0, steer, drift };
}
