// A small original soundtrack played by a step sequencer: each circuit has its own key and tempo.

const SONGS = {
  coast: { tempo: 126, root: 55, bass: [0, 0, 7, 0, 5, 5, 7, 10], lead: [12, null, 16, 19, null, 16, 14, null, 17, null, 21, 17, 19, null, 14, null] },
  canyon: { tempo: 112, root: 49, bass: [0, 0, 3, 0, -2, -2, 5, 3], lead: [15, null, null, 12, 10, null, 12, null, 7, null, 10, 12, 17, null, 15, null] },
  snow: { tempo: 134, root: 52, bass: [0, 7, 0, 7, -4, 3, -2, 5], lead: [24, 19, 15, null, 22, 19, 14, null, 20, 15, 12, null, 22, 17, 14, 19] },
  city: { tempo: 140, root: 50, bass: [0, 12, 0, 10, -5, 7, -2, 10], lead: [19, null, 19, 22, null, 24, 22, 19, 17, null, 15, null, 19, 15, null, 12] },
  forest: { tempo: 118, root: 57, bass: [0, 4, 7, 4, 5, 9, 7, 2], lead: [12, 14, 16, null, 19, null, 16, 12, 14, null, 11, null, 12, null, null, 7] },
  volcano: { tempo: 130, root: 47, bass: [0, 0, 1, 0, 0, 0, -2, 1], lead: [12, null, 13, null, 16, 13, 12, null, 19, null, 18, 16, 13, null, 12, null] },
};

SONGS.salt = { ...SONGS.canyon, tempo: 138, root: 54 };

const pitch =(midi) => 440 * Math.pow(2, (midi - 69) / 12);

export function createMusic(sounds) {
  let timer = null;
  let step = 0;
  let next = 0;

  function note(frequency, when, length, type, volume) {
    const ctx = sounds.context;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + length);
    osc.connect(gain).connect(sounds.output);
    osc.start(when);
    osc.stop(when + length + 0.02);
  }

  return {
    play(theme) {
      this.stop();
      const ctx = sounds.context;
      if (!ctx) return;
      const song = SONGS[theme];
      const beat = 60 / song.tempo / 2;
      next = ctx.currentTime + 0.1;
      step = 0;
      timer = setInterval(() => {
        while (next < ctx.currentTime + 0.25) {
          const bass = song.bass[Math.floor(step / 4) % song.bass.length];
          if (step % 2 === 0) note(pitch(song.root + bass - 12), next, beat * 1.7, 'triangle', 0.11);
          const lead = song.lead[step % song.lead.length];
          if (lead !== null && Math.floor(step / 32) % 2 === 1) note(pitch(song.root + lead + 12), next, beat * 1.4, 'square', 0.022);
          if (step % 4 === 0) note(62, next, 0.12, 'sine', 0.2);
          if (step % 2 === 1) note(7400 + (step % 4) * 400, next, 0.03, 'square', 0.012);
          next += beat;
          step++;
        }
      }, 60);
    },
    stop() {
      clearInterval(timer);
      timer = null;
    },
  };
}
