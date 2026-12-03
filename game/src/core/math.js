export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
	const t = clamp((v - a) / (b - a), 0, 1);
	return t * t * (3 - 2 * t);
};
export const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));

export const angleDelta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;

export function formatTime(seconds) {
	if (!Number.isFinite(seconds)) return '--:--.--';
	const m = Math.floor(seconds / 60);
	return `${m}:${(seconds - m * 60).toFixed(2).padStart(5, '0')}`;
}

export function ordinal(n) {
	const tail = n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
	return `${n}${tail}`;
}
