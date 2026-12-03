// Every sound is synthesised: an engine that climbs through gears, tyre hiss, barrier scrapes,
// countdown beeps, boosts and the fanfare at the flag.

import { clamp } from '../core/math.js';

export function createSounds() {
  let ctx = null;
  let master, engine, engineGain, growl, tone, skidGain, scrapeGain, windGain, noise;
  let muted = false;

  function hiss(filterType, frequency, q) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(master);
    source.start();
    return gain;
  }

  function start() {
    if (ctx) {
      ctx.resume();
      return;
    }
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.7;
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engine = ctx.createOscillator();
    engine.type = 'sawtooth';
    growl = ctx.createOscillator();
    growl.type = 'square';
    engine.connect(tone);
    growl.connect(tone);
    tone.connect(engineGain).connect(master);
    engine.start();
    growl.start();
    skidGain = hiss('bandpass', 1900, 5);
    scrapeGain = hiss('bandpass', 3600, 1.4);
    windGain = hiss('lowpass', 520, 0.4);
  }

  function blip(frequency, length, { type = 'square', volume = 0.18, delay = 0, slide = 0 } = {}) {
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(frequency * slide, t + length);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain).connect(master);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }

  const CUES = {
    count: () => blip(440, 0.22),
    go: () => blip(880, 0.55),
    perfectStart: () => [660, 880, 1320].forEach((f, i) => blip(f, 0.14, { delay: i * 0.07 })),
    wheelspin: () => blip(140, 0.4, { type: 'sawtooth', slide: 0.6 }),
    blueBoost: () => blip(220, 0.5, { type: 'sawtooth', slide: 4 }),
    goldBoost: () => { blip(220, 0.7, { type: 'sawtooth', slide: 6 }); blip(990, 0.3, { delay: 0.1 }); },
    wall: () => blip(95, 0.25, { type: 'square', volume: 0.3, slide: 0.5 }),
    bump: () => blip(130, 0.16, { type: 'triangle', volume: 0.4, slide: 0.5 }),
    overtake: () => { blip(740, 0.09); blip(988, 0.14, { delay: 0.08 }); },
    lap: () => { blip(660, 0.12); blip(880, 0.2, { delay: 0.12 }); },
    finalLap: () => [880, 880, 1175].forEach((f, i) => blip(f, 0.16, { delay: i * 0.15 })),
    finish: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => blip(f, 0.3, { delay: i * 0.16, volume: 0.22 })),
    select: () => blip(520, 0.08, { type: 'triangle' }),
  };

  return {
    start,
    get context() { return ctx; },
    get output() { return master; },
    cue(name) {
      CUES[name]?.();
    },
    toggleMute() {
      muted = !muted;
      if (ctx) master.gain.value = muted ? 0 : 0.7;
      return muted;
    },
    /** Called each frame with the player's car, or null to fall quiet. */
    drive(car) {
      if (!ctx) return;
      const t = ctx.currentTime;
      const set = (param, value) => param.setTargetAtTime(value, t, 0.05);
      if (!car) {
        for (const g of [engineGain, skidGain, scrapeGain, windGain]) set(g.gain, 0);
        return;
      }
      const pace = Math.abs(car.speed) / car.spec.top;
      const gear = Math.min(5, Math.floor(pace * 5.2));
      const revs = clamp(pace * 5.2 - gear, 0, 1.3) + car.spin;
      const base = 52 + gear * 9 + revs * (62 - gear * 3) + (car.boost > 0 ? 30 : 0);
      set(engine.frequency, base);
      set(growl.frequency, base * 0.503);
      set(tone.frequency, 320 + revs * 900 + pace * 700);
      set(engineGain.gain, 0.085 + revs * 0.03);
      set(skidGain.gain, car.drifting || car.squeal > 0.5 || (car.braking && car.speed > 35) ? 0.13 : 0);
      set(scrapeGain.gain, car.scrape > 0 ? 0.28 : car.offroad && pace > 0.1 ? 0.07 : 0);
      set(windGain.gain, pace * pace * 0.28);
    },
  };
}
