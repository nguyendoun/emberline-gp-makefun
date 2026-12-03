// The corner call-out at the bottom of the frame: which way the road goes next, how far off it
// is, the speed to take it at, and a red BRAKE! when the car is arriving too fast.

import { createCoach } from '../coaching/corner-advice.js';

const WORDS = { brake: 'BRAKE!', ready: 'GET READY TO BRAKE', turn: 'HOLD THE LINE', go: 'FLAT OUT' };

export function createCornerPanel(root) {
  const [arrow, state, detail] = root.querySelectorAll('b, strong, span');
  let coach = null;

  return {
    begin(race) {
      coach = createCoach(race);
    },
    update(race) {
      const advice = race.phase === 'racing' ? coach.advise(race.player.car) : null;
      root.hidden = !advice;
      if (!advice) return;
      const { corner, distance } = advice;
      root.dataset.state = advice.state;
      arrow.textContent = corner.side > 0 ? '↰' : '↱';
      state.textContent = WORDS[advice.state];
      const where = distance > 4 ? `${corner.name} IN ${Math.round(distance / 5) * 5} m` : corner.name;
      detail.textContent = `${where} · TAKE IT AT ${Math.round(corner.speed * 3.6)} km/h`;
    },
  };
}
