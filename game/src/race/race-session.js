import { createCar, stepCar } from '../cars/car-physics.js';
import { createDriver, drive } from '../cars/rival-driver.js';
import { resolveCollisions, draftAmount } from '../cars/collisions.js';
import { carById } from '../data/cars.js';
import { RIVALS } from '../data/drivers.js';
import { createRandom } from '../core/random.js';

export const COUNTDOWN = 4.2;
const LAMP_GAP = 0.75;
const LAST_LAMP = COUNTDOWN - LAMP_GAP * 4;
export const lampsLit = (time) => Math.min(5, Math.floor((time + COUNTDOWN) / LAMP_GAP) + 1);
export const FIELD = RIVALS.length + 1;
const PLAYER_SLOT = 7;
export const gridSlot = (slot) => [-7 - slot * 5.5, slot % 2 ? -3.4 : 3.4];
const GATE = 15;
const CLEAR = 3.5;
const IDLE = { throttle: 0, brake: 0, steer: 0, drift: false };

export function createRace(track, path, carId, seed = 7) {
	const random = createRandom(seed);
	const rivals = RIVALS.slice();
	const entries = Array.from({ length: FIELD }, (_, slot) => {
		const isPlayer = slot === PLAYER_SLOT;
		const persona = isPlayer ? { name: 'You', car: carId, paint: carById(carId).paint, pace: 1.015, lane: 0.1, aggression: 0.5 } : rivals.shift();
		const spec = carById(persona.car);
		const car = createCar(spec, path, ...gridSlot(slot));
		return {
			name: persona.name, paint: persona.paint, spec, car, isPlayer,
			driver: createDriver(persona, car, path, track.grip, random),
			laps: [], lapStart: 0, lapsDone: car.lap, finished: false, finishTime: Infinity,
			stamps: [], position: slot + 1, topSpeed: 0,
		};
	});
	const player = entries[PLAYER_SLOT];
	const events = [];
	const race = {
		track, path, entries, player, events,
		time: -COUNTDOWN, phase: 'countdown', order: entries.slice(),
		gasSince: null, overtakes: 0, driftBoosts: 0, lost: 0,
	};
	const emit = (type, data) => events.push({ type, ...data });

	function judgeLaunch() {
		if (race.gasSince === null) return;
		if (race.gasSince >= -LAST_LAMP) {
			player.car.boost = 1.1;
			emit('perfectStart');
		} else if (race.gasSince < -LAST_LAMP - 0.3) {
			player.car.spin = 0.65;
			emit('wheelspin');
		}
	}

	function countLaps(entry) {
		const { car } = entry;
		if (car.lap <= entry.lapsDone) return;
		entry.lapsDone = car.lap;
		if (car.lap <= 0 || entry.finished) return;
		const lapTime = race.time - entry.lapStart;
		entry.lapStart = race.time;
		entry.laps.push(lapTime);
		if (car.lap >= track.laps) {
			entry.finished = true;
			entry.finishTime = race.time;
			if (entry.isPlayer) {
				race.phase = 'finished';
				emit('finish', { position: standings().indexOf(entry) + 1 });
			}
		} else if (entry.isPlayer) {
			emit(car.lap === track.laps - 1 ? 'finalLap' : 'lap', { lapTime });
		}
	}

	function countOvertakes(position) {
		for (const rival of entries) {
			const lead = rival.car.progress - player.car.progress;
			if (lead > CLEAR) rival.ahead = true;
			else if (lead < -CLEAR && rival.ahead) {
				rival.ahead = false;
				if (race.time > 4) {
					race.overtakes++;
					emit('overtake', { position, name: rival.name });
				}
			}
		}
	}

	function recover(dt) {
		const { car } = player;
		const road = path.samples[car.index];
		const backwards = Math.cos(car.heading - road.heading) < -0.35;
		race.lost = backwards && !player.finished ? race.lost + dt : 0;
		if (race.lost < 3) return;
		race.lost = 0;
		Object.assign(car, { x: road.x, z: road.z, heading: road.heading, course: road.heading, speed: 8, drifting: 0, charge: 0, boost: 0 });
		emit('recovered');
	}

	const standings = () => entries.slice().sort((a, b) => (a.finishTime - b.finishTime) || (b.car.progress - a.car.progress));
	const rank = () => {
		race.order = standings();
		race.order.forEach((e, i) => (e.position = i + 1));
	};

	race.step = (command, dt) => {
		const before = race.time;
		race.time += dt;
		if (race.phase === 'countdown') {
			if (command.throttle === 0) race.gasSince = null;
			else race.gasSince ??= race.time;
			for (const mark of [-3, -2, -1]) if (before < mark && race.time >= mark) emit('count', { value: -mark });
			if (race.time >= 0) {
				race.phase = 'racing';
				emit('go');
				judgeLaunch();
			}
			return;
		}
		const cars = entries.map((e) => e.car);
		for (const entry of entries) {
			const { car, driver, isPlayer } = entry;
			let wish = command;
			if (!isPlayer || entry.finished) {
				wish = !isPlayer && race.time < driver.reaction ? IDLE : drive(driver, path, cars, isPlayer ? null : player.car, race.time, dt);
				if (entry.finished && car.speed >= 28) wish = { ...wish, throttle: 0 };
			}
			car.draft = draftAmount(car, cars);
			stepCar(car, wish, path, track.grip, dt);
			entry.topSpeed = Math.max(entry.topSpeed, car.speed);
		}
		resolveCollisions(cars);
		recover(dt);
		for (const entry of entries) {
			countLaps(entry);
			const gate = Math.floor((entry.car.progress + path.length) / GATE);
			while (entry.stamps.length <= gate) entry.stamps.push(race.time);
			for (const type of entry.car.events.splice(0)) {
				if (!entry.isPlayer) continue;
				if (type.endsWith('Boost')) race.driftBoosts++;
				emit(type);
			}
		}
		rank();
		if (!player.finished) countOvertakes(player.position);
	};

	race.gapTo = (other) => {
		const [front, back] = other.car.progress > player.car.progress ? [other, player] : [player, other];
		const passed = front.stamps[Math.floor((back.car.progress + path.length) / GATE)];
		const gap = passed === undefined ? 0 : Math.max(0, race.time - passed);
		return front === other ? gap : -gap;
	};

	race.results = () => standings().map((e) => ({
		name: e.name, car: e.spec.name, paint: e.paint, isPlayer: e.isPlayer,
		time: e.finished ? e.finishTime : race.time + Math.max(0, track.laps * path.length - e.car.progress) / 44,
		best: e.laps.length ? Math.min(...e.laps) : NaN,
	})).sort((a, b) => a.time - b.time);

	rank();
	return race;
}
