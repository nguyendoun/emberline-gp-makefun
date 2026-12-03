// Car against car: push the two apart and trade momentum, the heavier one winning the shove.

const REACH = 3.1;

export function resolveCollisions(cars) {
  for (let i = 0; i < cars.length; i++) {
    for (let j = i + 1; j < cars.length; j++) {
      const a = cars[i], b = cars[j];
      let dx = b.x - a.x, dz = b.z - a.z;
      const d = Math.hypot(dx, dz);
      if (d >= REACH || d === 0) continue;
      dx /= d;
      dz /= d;
      const share = b.spec.mass / (a.spec.mass + b.spec.mass);
      const overlap = REACH - d;
      a.x -= dx * overlap * share;
      a.z -= dz * overlap * share;
      b.x += dx * overlap * (1 - share);
      b.z += dz * overlap * (1 - share);

      const av = [Math.sin(a.course) * a.speed, Math.cos(a.course) * a.speed];
      const bv = [Math.sin(b.course) * b.speed, Math.cos(b.course) * b.speed];
      const closing = (av[0] - bv[0]) * dx + (av[1] - bv[1]) * dz;
      if (closing <= 0) continue;
      const impulse = closing * 1.25;
      av[0] -= dx * impulse * share;
      av[1] -= dz * impulse * share;
      bv[0] += dx * impulse * (1 - share);
      bv[1] += dz * impulse * (1 - share);
      for (const [car, v] of [[a, av], [b, bv]]) {
        const along = Math.sin(car.heading) * v[0] + Math.cos(car.heading) * v[1];
        car.speed = Math.hypot(v[0], v[1]) * (along < 0 ? -1 : 1);
        if (Math.abs(car.speed) > 1) car.course = Math.atan2(v[0] * Math.sign(car.speed), v[1] * Math.sign(car.speed));
        if (closing > 4 && car.bump === 0) {
          car.bump = 0.35;
          car.events.push('bump');
        }
      }
    }
  }
}

/** How deep a car sits in another's slipstream, 0 to 1. */
export function draftAmount(car, cars) {
  let best = 0;
  for (const other of cars) {
    if (other === car) continue;
    const dx = other.x - car.x, dz = other.z - car.z;
    const ahead = dx * Math.sin(car.course) + dz * Math.cos(car.course);
    const side = Math.abs(dx * Math.cos(car.course) - dz * Math.sin(car.course));
    if (ahead > 3 && ahead < 26 && side < 2.4 && other.speed > 20) best = Math.max(best, 1 - (ahead - 3) / 30);
  }
  return best;
}
