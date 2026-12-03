// An original soundtrack on a step sequencer: a key and tempo per land. Semitones; _ rests.

const _ = null;
const SONGS = {
	coast: { tempo: 126, root: 55, bass: [0, 0, 7, 0, 5, 5, 7, 10], lead: [12, _, 16, 19, _, 16, 14, _, 17, _, 21, 17, 19, _, 14, _] },
	canyon: { tempo: 112, root: 49, bass: [0, 0, 3, 0, -2, -2, 5, 3], lead: [15, _, _, 12, 10, _, 12, _, 7, _, 10, 12, 17, _, 15, _] },
	snow: { tempo: 134, root: 52, bass: [0, 7, 0, 7, -4, 3, -2, 5], lead: [24, 19, 15, _, 22, 19, 14, _, 20, 15, 12, _, 22, 17, 14, 19] },
	city: { tempo: 140, root: 50, bass: [0, 12, 0, 10, -5, 7, -2, 10], lead: [19, _, 19, 22, _, 24, 22, 19, 17, _, 15, _, 19, 15, _, 12] },
	forest: { tempo: 118, root: 57, bass: [0, 4, 7, 4, 5, 9, 7, 2], lead: [12, 14, 16, _, 19, _, 16, 12, 14, _, 11, _, 12, _, _, 7] },
	volcano: { tempo: 130, root: 47, bass: [0, 0, 1, 0, 0, 0, -2, 1], lead: [12, _, 13, _, 16, 13, 12, _, 19, _, 18, 16, 13, _, 12, _] },
};
SONGS.salt = { ...SONGS.canyon, tempo: 138, root: 54 };

const pitch = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function createMusic(sounds) {
	let timer = null;

	function note(frequency, when, length, type, volume) {
		const ctx = sounds.context;
		const osc = ctx.createOscillator(), gain = ctx.createGain();
		osc.type = type;
		osc.frequency.value = frequency;
		gain.gain.setValueAtTime(volume, when);
		gain.gain.exponentialRampToValueAtTime(0.001, when + length);
		osc.connect(gain).connect(sounds.output);
		osc.start(when);
		osc.stop(when + length + 0.02);
	}

	return {
		play(land) {
			this.stop();
			const ctx = sounds.context;
			if (!ctx) return;
			const song = SONGS[land], beat = 30 / song.tempo;
			let step = 0, next = ctx.currentTime + 0.1;
			timer = setInterval(() => {
				for (; next < ctx.currentTime + 0.25; next += beat, step++) {
					const lead = song.lead[step % song.lead.length];
					if (step % 2 === 0) note(pitch(song.root + song.bass[Math.floor(step / 4) % song.bass.length] - 12), next, beat * 1.7, 'triangle', 0.11);
					if (lead !== null && Math.floor(step / 32) % 2 === 1) note(pitch(song.root + lead + 12), next, beat * 1.4, 'square', 0.022);
					if (step % 4 === 0) note(62, next, 0.12, 'sine', 0.2);
					if (step % 2 === 1) note(7400 + (step % 4) * 400, next, 0.03, 'square', 0.012);
				}
			}, 60);
		},
		stop() {
			clearInterval(timer);
		},
	};
}
