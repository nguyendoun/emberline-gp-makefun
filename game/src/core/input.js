// Keyboard and mouse, folded into one driving command per step.

const KEYS = {
  throttle: ['KeyW', 'ArrowUp'],
  brake: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  drift: ['Space', 'ShiftLeft', 'ShiftRight'],
};

export function createInput(target) {
  const held = new Set();
  const pressed = [];
  const mouse = { active: false, steer: 0, throttle: false, brake: false };

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) pressed.push(e.code);
    held.add(e.code);
    if (Object.values(KEYS).some((list) => list.includes(e.code))) mouse.active = false;
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());

  // Mouse driving: hold the left button for gas and steer by the pointer's side; right button brakes.
  const steerFrom = (e) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.steer = Math.max(-1, Math.min(1, -x * 2.2));
  };
  target.addEventListener('mousedown', (e) => {
    mouse.active = true;
    if (e.button === 0) mouse.throttle = true;
    if (e.button === 2) mouse.brake = true;
    steerFrom(e);
  });
  window.addEventListener('mousemove', steerFrom);
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) mouse.throttle = false;
    if (e.button === 2) mouse.brake = false;
  });
  target.addEventListener('contextmenu', (e) => e.preventDefault());

  const down = (name) => KEYS[name].some((code) => held.has(code));

  return {
    /** The driving command: steer is +1 for full left, -1 for full right. */
    command() {
      if (mouse.active) {
        return { throttle: mouse.throttle ? 1 : 0, brake: mouse.brake ? 1 : 0, steer: mouse.steer, drift: down('drift') };
      }
      return {
        throttle: down('throttle') ? 1 : 0,
        brake: down('brake') ? 1 : 0,
        steer: (down('left') ? 1 : 0) - (down('right') ? 1 : 0),
        drift: down('drift'),
      };
    },
    /** Keys that went down since the last call, for menus and one-shot actions. */
    takePressed() {
      return pressed.splice(0);
    },
  };
}
