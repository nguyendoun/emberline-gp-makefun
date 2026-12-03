// The four cars. Speeds are metres per second, grip and brakes are metres per second squared.

export const CARS = [
  {
    id: 'kestrel', name: 'Kestrel', shape: 'formula', tagline: 'Open wheels. Glued to the road.',
    top: 70, accel: 20.5, grip: 31, brake: 45, mass: 0.8, offroad: 0.42, driftCharge: 0.8,
    paint: 0xff3b30, trim: 0x15171c,
    bars: { speed: 3, grip: 5, weight: 1, drift: 2 },
  },
  {
    id: 'bullock', name: 'Bullock', shape: 'truck', tagline: 'Heavy pickup. Shrugs off grass and rivals.',
    top: 68, accel: 20, grip: 26, brake: 38, mass: 1.7, offroad: 0.8, driftCharge: 1,
    paint: 0xffb000, trim: 0x2b2f38,
    bars: { speed: 2, grip: 2, weight: 5, drift: 3 },
  },
  {
    id: 'stiletto', name: 'Stiletto', shape: 'wedge', tagline: 'Long wedge. Fastest flat out, brake early.',
    top: 81, accel: 20, grip: 26.5, brake: 38, mass: 1.1, offroad: 0.4, driftCharge: 1.05,
    paint: 0x8b5cff, trim: 0x101018,
    bars: { speed: 5, grip: 2, weight: 3, drift: 3 },
  },
  {
    id: 'pipit', name: 'Pipit', shape: 'bubble', tagline: 'Bubble hatch. Drifts early, boosts hard.',
    top: 68, accel: 24, grip: 28, brake: 42, mass: 0.95, offroad: 0.55, driftCharge: 1.55,
    paint: 0x19c8b9, trim: 0xf4efe2,
    bars: { speed: 2, grip: 4, weight: 2, drift: 5 },
  },
];

export const carById = (id) => CARS.find((c) => c.id === id) ?? CARS[0];
