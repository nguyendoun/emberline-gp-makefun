// Puts a running race into its circuit scene: poses the car models, rolls their wheels and turns
// what the tyres are doing into skid marks, smoke, sparks, brake lights and boost flames.

import * as THREE from 'three';
import { buildCar, nameTag } from '../cars/car-models.js';
import { DRIFT_BLUE, DRIFT_GOLD } from '../cars/car-physics.js';
import { createSkidMarks } from '../fx/skid-marks.js';
import { createParticles } from '../fx/particles.js';
import { createConfetti } from '../fx/confetti.js';
import { createTyreSpray } from '../weather/tyre-spray.js';
import { createBrakeGuide } from '../coaching/brake-guide.js';
import { COUNTDOWN, lampsLit } from '../race/race-session.js';
import { angleDelta, clamp, damp } from '../core/math.js';

export function createRaceView(circuit, race, track, ghost) {
  const { scene } = circuit;
  const added = new THREE.Group();
  scene.add(added);
  const night = Boolean(track.night), wet = track.weather === 'rain';
  scene.environment = circuit.environment;

  const models = race.entries.map((entry) => {
    const model = buildCar(entry.spec, entry.paint, { headlights: night });
    if (!entry.isPlayer) {
      model.tag = nameTag(entry.name, entry.paint);
      model.group.add(model.tag);
    }
    added.add(model.group);
    return { ...model, roll: 0, spin: 0, swing: 0 };
  });
  const marker = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.65, 4), new THREE.MeshBasicMaterial({ color: 0xffe23a }));
  marker.rotation.x = Math.PI;
  added.add(marker);

  const phantom = buildCar(race.player.spec, 0x9fe8ff, { ghost: true });
  phantom.group.visible = false;
  added.add(phantom.group);

  const skids = createSkidMarks(night);
  added.add(skids.mesh);
  const particles = createParticles(added);
  const confetti = createConfetti(added, race.path.samples[0]);
  const spray = wet ? createTyreSpray(added) : null;
  const guide = createBrakeGuide(race);
  added.add(guide.mesh);
  let celebrated = false;
  let emitClock = 0;
  let solo = false;

  const wheelSpot = (car, side, back, lift) => ({
    x: car.x + Math.cos(car.heading) * side - Math.sin(car.heading) * back,
    y: car.y + lift,
    z: car.z - Math.sin(car.heading) * side - Math.cos(car.heading) * back,
  });

  function effects(entry, i, puffNow) {
    const { car } = entry;
    const sliding = car.drifting !== 0 || (car.braking && car.speed > 30) || car.squeal > 0.5 || car.spin > 0;
    for (const side of [-1, 1]) {
      skids.trace(`${i}:${side}`, sliding ? wheelSpot(car, side * 1.0, 1.4, 0.13) : null);
      if (!puffNow) continue;
      if (sliding && Math.abs(car.speed) + car.spin * 40 > 12) particles.smoke(wheelSpot(car, side * 1.05, 1.8, 0.45), 0xe9e8ee, car.drifting ? 1 : 0.7);
      else if (car.offroad && Math.abs(car.speed) > 8) particles.smoke(wheelSpot(car, side * 1.05, 1.8, 0.3), track.theme.dust, 0.85);
      if (spray && car.speed > 16) spray.throwUp(wheelSpot(car, side * 1.05, 2.1, 0.4), car);
    }
    if (car.drifting && car.charge >= DRIFT_BLUE) {
      const tint = car.charge >= DRIFT_GOLD ? 0xffa414 : 0x2fbcff;
      for (const side of [-1, 1]) particles.spark(wheelSpot(car, side * 1.15, 1.7, 0.35), tint, 6, car.charge >= DRIFT_GOLD ? 0.62 : 0.46);
    }
    if (car.scrape > 0) {
      // The barrier sits on the road's left (+1) or right (-1) side.
      const c = race.path.samples[car.index];
      const at = { x: car.x + c.lx * car.scrapeSide * 1.25, y: car.y + 0.7, z: car.z + c.lz * car.scrapeSide * 1.25 };
      for (let k = 0; k < 7; k++) particles.spark(at, k % 3 ? 0xffb52e : 0xfff3c0, 12 + k, k ? 0.46 : 1.3);
    }
  }

  return {
    particles,
    /** For the garage: only the player's car stands on the grid. */
    showcase() {
      solo = true;
      guide.mesh.removeFromParent();
      models.forEach((model, i) => (model.group.visible = race.entries[i].isPlayer));
    },
    update(dt, camera) {
      emitClock += dt;
      const puffNow = emitClock > 0.028;
      if (puffNow) emitClock = 0;
      race.entries.forEach((entry, i) => {
        const { car } = entry;
        const model = models[i];
        model.group.position.set(car.x, car.y + 0.07, car.z);
        const along = Math.cos(angleDelta(car.heading, race.path.samples[car.index].heading));
        // A drift is drawn with the tail hung further out than the physics needs, so it reads at a glance.
        model.swing = damp(model.swing, car.drifting ? car.drifting * 0.2 + car.slip * 0.45 : 0, 9, dt);
        model.group.rotation.set(-Math.atan(race.path.samples[car.index].slope) * along, car.heading + model.swing, 0);
        const lean = clamp(car.steer * car.speed * 0.0021, -0.09, 0.09) + (car.drifting ? car.drifting * 0.05 : 0);
        model.roll = damp(model.roll, lean, 8, dt);
        const shake = car.offroad || car.scrape > 0 || car.spin > 0 ? Math.sin(race.time * 61 + i) * 0.035 : 0;
        model.body.rotation.set(car.braking ? 0.035 : car.boost > 0 ? -0.035 : 0, 0, model.roll + shake);
        model.spin += (car.speed + car.spin * 50) * dt;
        for (const w of model.wheels) w.mesh.rotation.x = model.spin / w.radius;
        for (const p of model.pivots) p.rotation.y = (car.drifting ? -car.slip * 0.7 : car.steer * 0.38);
        model.brake.color.set(car.braking ? 0xff2a1c : 0x8a1210);
        model.flames.forEach((f, k) => {
          f.visible = car.boost > 0;
          f.scale.set(1, 1, 0.75 + 0.35 * Math.abs(Math.sin(race.time * 37 + k * 2)));
        });
        if (model.tag) {
          const d = camera.position.distanceTo(model.group.position);
          model.tag.visible = d > 17 && d < 70;
          // A rival right on the lens would hide the road, so it is not drawn until it drops back or pulls ahead.
          if (!solo) model.group.visible = d > 7.4;
        }
        if (dt > 0) effects(entry, i, puffNow);
      });

      const me = race.player.car;
      marker.position.set(me.x, me.y + 3 + Math.sin(race.time * 5) * 0.12, me.z);
      marker.rotation.y = race.time * 2.5;
      marker.visible = race.time > -COUNTDOWN && race.time < 2.5;

      const trace = race.phase === 'racing' && ghost ? ghost.at(race.time - race.player.lapStart) : null;
      phantom.group.visible = Boolean(trace) && Math.hypot(trace.x - me.x, trace.z - me.z) > 9;
      if (trace) {
        phantom.group.position.set(trace.x, trace.y + 0.07, trace.z);
        phantom.group.rotation.y = trace.heading;
      }

      const red = race.phase === 'countdown' ? lampsLit(race.time) : 0;
      circuit.gantry.setLamps(red, race.phase !== 'countdown' && race.time < 3);
      particles.update(dt);
      spray?.update(dt);
      guide.mesh.visible = race.phase !== 'finished';
      if (race.phase === 'finished' && !celebrated) {
        celebrated = true;
        confetti.burst();
      }
      confetti.update(dt);
    },
    dispose() {
      scene.remove(added);
      // Free this race's cars and effects on the graphics card: every restart builds new ones.
      added.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [].concat(o.material ?? [])) {
          m.map?.dispose();
          m.dispose();
        }
      });
    },
  };
}
