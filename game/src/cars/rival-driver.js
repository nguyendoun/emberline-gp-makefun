// A rival's brain: follow a line, brake for the corner ahead, drift the tight ones, pull out to
// pass, and press harder or ease off so the field stays close to the player for the whole race.

import { clamp, damp, angleDelta } from '../core/math.js';
import { speedProfile } from '../track/path.js';

export function createDriver(persona, car, path, trackGrip, random) {
  const profile = speedProfile(path, car.spec.grip * trackGrip, car.spec.brake * (0.4 + 0.6 * trackGrip) * 0.7, car.spec.top * 1.3);
  return { persona, car, profile, lane: car.lateral, wander: random() * 6, boostWait: random.range(5, 12), reaction: random.range(0.05, 0.35) };
}

export function drive(driver, path, cars, leader, time, dt) {
  const { car, persona, profile } = driver;
  const ahead = path.samples[path.wrap(car.index + 14)];
  const corner = clamp(ahead.curve * 55, -1, 1);
  let wanted = persona.lane * 3.6 * (1 - Math.abs(corner)) + corner * 4.3 + Math.sin(time * 0.5 + driver.wander) * 0.8;

  // Pull out around whoever is close ahead; a timid driver gives more room.
  for (const other of cars) {
    if (other === car) continue;
    const gap = other.progress - car.progress;
    if (gap > 0.5 && gap < 6 + Math.abs(car.speed) * 0.25 && Math.abs(other.lateral - wanted) < 3.6 - persona.aggression) {
      wanted = other.lateral + (other.lateral > 0 ? -4.2 : 4.2);
    }
  }
  driver.lane = damp(driver.lane, clamp(wanted, -5.8, 5.8), 2.6, dt);

  const aim = path.pointAt(car.s + 9 + Math.abs(car.speed) * 0.3, driver.lane);
  const error = angleDelta(Math.atan2(aim.x - car.x, aim.z - car.z), car.drifting ? car.course : car.heading);
  let steer = clamp(error * 3.4, -1, 1);

  // Rubber band: stragglers find power, runaways lift, the pack stays together.
  const gap = leader ? car.progress - leader.progress : 0;
  const band = clamp(-gap / 105, -1, 1);
  car.paceTop = persona.pace * (1 + (band > 0 ? band * 0.19 : band * 0.11));
  car.paceAccel = 1 + (band > 0 ? band * 0.4 : band * 0.15);
  const nerve = persona.pace * (1 + (band > 0 ? band * 0.085 : band * 0.075));

  // A rival far up the road waits: someone who has had a bad lap can still get back into the fight.
  const wait = 1 - clamp((gap - 220) / 400, 0, 1) * 0.22;
  car.paceTop *= wait;
  const target = profile[path.wrap(car.index + Math.round(Math.abs(car.speed) * 0.09))] * nerve * wait;
  const throttle = car.speed < target ? 1 : 0;
  const brake = car.speed > target + 2.5 ? 1 : 0;

  const tight = Math.abs(path.samples[path.wrap(car.index + 6)].curve) > 0.02;
  const drift = tight && Math.abs(path.samples[car.index].curve) > 0.012 && Math.abs(car.lateral) < 6.5 && car.speed > 21;
  if (drift && car.drifting) steer = clamp(error * 3 * car.drifting, -0.9, 1) * car.drifting;

  driver.boostWait -= dt;
  if (driver.boostWait < 0 && Math.abs(corner) < 0.2 && gap < -12) {
    car.boost = 0.8;
    driver.boostWait = 7 + persona.aggression * 6;
  }
  return { throttle, brake, steer, drift };
}
