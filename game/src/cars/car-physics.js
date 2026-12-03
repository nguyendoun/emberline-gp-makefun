import { clamp, damp, angleDelta } from '../core/math.js';
import { ROAD_HALF, WALL_HALF } from '../track/path.js';

export const DRIFT_BLUE = 0.55;
export const DRIFT_GOLD = 1.35;
const WALL_REACH = WALL_HALF - 1.15;

export function createCar(spec, path, s, lateral) {
	const at = path.pointAt(s, lateral);
	const wrapped = ((s % path.length) + path.length) % path.length, lap = Math.floor(s / path.length);
	return {
		spec,
		x: at.x, y: at.y, z: at.z, heading: at.heading, course: at.heading,
		speed: 0, steer: 0, index: at.index, s: wrapped, lateral, lap,
		progress: lap * path.length + wrapped,
		drifting: 0, charge: 0, boost: 0, slip: 0, draft: 0,
		offroad: false, scrape: 0, scrapeSide: 0, squeal: 0, spin: 0, stall: 0, braking: false, bump: 0,
		paceTop: 1, paceAccel: 1,
		events: [],
	};
}

export function stepCar(car, command, path, trackGrip, dt) {
	const { spec } = car;
	car.offroad = Math.abs(car.lateral) > ROAD_HALF + 0.9;
	const grip = spec.grip * trackGrip * (car.offroad ? 0.5 + spec.offroad * 0.4 : 1);
	car.steer = damp(car.steer, command.steer, 14, dt);
	for (const timer of ['boost', 'scrape', 'bump', 'spin', 'stall']) car[timer] = Math.max(0, car[timer] - dt);

	const top = spec.top * car.paceTop * (1 + car.draft * 0.09) * (car.boost > 0 ? 1.24 : 1);
	let push = 0;
	if (command.throttle > 0 && car.spin === 0 && car.stall === 0) {
		const room = clamp(1 - (car.speed / top) ** 2, 0, 1);
		push += spec.accel * car.paceAccel * (1 + car.draft * 0.25) * (0.25 + 0.75 * room) * (room > 0 ? 1 : 0) * command.throttle;
	} else {
		push -= Math.sign(car.speed) * (2.5 + Math.abs(car.speed) * 0.07);
	}
	if (car.boost > 0 && car.speed < top) push += 24;
	if (car.speed > top) push -= (car.speed - top) * 1.4;
	car.braking = command.brake > 0 && car.speed > 0.5;
	if (car.braking) push -= spec.brake * (0.4 + 0.6 * trackGrip);
	else if (command.brake > 0 && command.throttle === 0 && car.speed > -11) push -= 11;
	const limit = spec.top * spec.offroad;
	if (car.offroad && car.boost === 0 && car.speed > limit) push -= (car.speed - limit) * 1.8 + 4;
	car.speed += push * dt;
	if (command.throttle === 0 && command.brake === 0 && Math.abs(car.speed) < 0.4) car.speed = 0;

	const pace = Math.abs(car.speed);
	const turnRate = Math.min(2.3 * clamp(pace / 11, 0, 1), grip / Math.max(pace, 1));
	if (!car.drifting && command.drift && Math.abs(car.steer) > 0.35 && car.speed > 17) {
		car.drifting = Math.sign(car.steer);
		car.charge = 0;
	}
	if (car.drifting && (!command.drift || car.speed < 13)) releaseDrift(car, command.drift);

	if (car.drifting) {
		const lean = clamp(car.steer * car.drifting, -1, 1);
		car.heading += car.drifting * turnRate * (1.28 + lean * 0.6) * dt;
		const follow = turnRate * (1.13 + lean * 0.27) * dt;
		car.course += clamp(angleDelta(car.heading, car.course), -follow, follow);
		const slide = angleDelta(car.heading, car.course);
		if (Math.abs(slide) > 0.62) car.course = car.heading - Math.sign(slide) * 0.62;
		car.speed -= pace * 0.035 * dt;
		car.charge += dt * spec.driftCharge * clamp(Math.abs(slide) * 3.2, 0.25, 1.1) * clamp(pace / 30, 0.4, 1.2);
		car.squeal = 1;
	} else {
		car.heading += car.steer * turnRate * Math.sign(car.speed || 1) * dt;
		const follow = ((grip / Math.max(pace, 8)) * 1.7 + 0.5) * dt;
		car.course += clamp(angleDelta(car.heading, car.course), -follow, follow);
		const overload = Math.abs(car.steer) > 0.75 && pace > Math.sqrt(grip * 55);
		car.squeal = damp(car.squeal, overload ? 1 : 0, 10, dt);
		if (overload) car.speed -= pace * 0.11 * dt;
	}
	car.slip = angleDelta(car.heading, car.course);

	car.x += Math.sin(car.course) * car.speed * dt;
	car.z += Math.cos(car.course) * car.speed * dt;
	settleOnTrack(car, path, dt);
}

function releaseDrift(car, stillHeld) {
	const gold = car.charge >= DRIFT_GOLD;
	if (!stillHeld && car.charge >= DRIFT_BLUE) {
		car.boost = Math.max(car.boost, gold ? 1.5 : 0.75);
		car.events.push(gold ? 'goldBoost' : 'blueBoost');
	}
	car.drifting = 0;
	car.charge = 0;
}

function settleOnTrack(car, path, dt) {
	car.index = path.nearest(car.x, car.z, car.index);
	let place = path.locate(car.x, car.z, car.index);
	if (Math.abs(place.lateral) > WALL_REACH) {
		const side = Math.sign(place.lateral), c = path.samples[car.index];
		const excess = place.lateral - side * WALL_REACH;
		car.x -= c.lx * excess;
		car.z -= c.lz * excess;
		const off = angleDelta(car.course, c.heading), onward = Math.cos(off) >= 0 ? 1 : -1;
		const into = Math.abs(Math.sin(off));
		if (into > 0.04) {
			if (car.scrape === 0 && into * Math.abs(car.speed) > 7) {
				car.events.push('wall');
				car.speed *= 1 - Math.min(0.55, 0.22 + into * 0.7);
				car.stall = 0.65;
			}
			car.speed *= 1 - Math.min(0.5, into * 0.55);
			car.course = c.heading + (onward > 0 ? 0 : Math.PI) - side * onward * 0.06;
			car.heading += angleDelta(car.course, car.heading) * 0.6;
			car.drifting = 0;
			car.charge = 0;
		}
		if (Math.abs(car.speed) > 6) {
			car.scrape = 0.18;
			car.scrapeSide = side;
			car.speed -= (car.speed * 0.95 + Math.sign(car.speed) * 9) * dt;
		}
		place = path.locate(car.x, car.z, car.index);
	}
	const change = place.s - car.s;
	if (Math.abs(change) > path.length / 2) car.lap -= Math.sign(change);
	car.s = place.s;
	car.lateral = place.lateral;
	car.y = place.y;
	car.progress = car.lap * path.length + car.s;
}
