const KEYS = {
	throttle: ['KeyW', 'ArrowUp'],
	brake: ['KeyS', 'ArrowDown'],
	left: ['KeyA', 'ArrowLeft'],
	right: ['KeyD', 'ArrowRight'],
	drift: ['Space', 'ShiftLeft', 'ShiftRight'],
};
const DRIVING = Object.values(KEYS).flat();

export function createInput(target) {
	const held = new Set(), pressed = [];
	const mouse = { active: false, steer: 0, throttle: 0, brake: 0 };
	const down = (name) => (KEYS[name].some((code) => held.has(code)) ? 1 : 0);

	window.addEventListener('keydown', (e) => {
		if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
		if (!e.repeat) pressed.push(e.code);
		held.add(e.code);
		if (DRIVING.includes(e.code)) mouse.active = false;
	});
	window.addEventListener('keyup', (e) => held.delete(e.code));
	window.addEventListener('blur', () => held.clear());

	const button = (e, value) => {
		if (e.button === 0) mouse.throttle = value;
		if (e.button === 2) mouse.brake = value;
	};
	const steerFrom = (e) => {
		mouse.steer = Math.max(-1, Math.min(1, (1 - (e.clientX / window.innerWidth) * 2) * 2.2));
	};
	target.addEventListener('mousedown', (e) => {
		mouse.active = true;
		button(e, 1);
		steerFrom(e);
	});
	window.addEventListener('mousemove', steerFrom);
	window.addEventListener('mouseup', (e) => button(e, 0));
	target.addEventListener('contextmenu', (e) => e.preventDefault());

	return {
		command() {
			const drift = Boolean(down('drift'));
			if (mouse.active) return { throttle: mouse.throttle, brake: mouse.brake, steer: mouse.steer, drift };
			return { throttle: down('throttle'), brake: down('brake'), steer: down('left') - down('right'), drift };
		},
		takePressed: () => pressed.splice(0),
	};
}
