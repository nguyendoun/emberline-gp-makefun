// The eight cars. Speeds are metres per second, grip and brakes are metres per second squared.
// bars are the garage's 1 to 5 ratings: speed, grip, weight, drift.

export const CARS = [
	{
		id: 'kestrel', name: 'Kestrel', shape: 'formula', tagline: 'Open wheels, glued down.',
		top: 70, accel: 20.5, grip: 31, brake: 45, mass: 0.8, offroad: 0.42, driftCharge: 0.8,
		paint: 0xff3b30, trim: 0x15171c, bars: [3, 5, 1, 2],
	},
	{
		id: 'bullock', name: 'Bullock', shape: 'truck', tagline: 'Pickup. Shrugs off grass.',
		top: 68, accel: 20, grip: 26, brake: 38, mass: 1.7, offroad: 0.8, driftCharge: 1,
		paint: 0xffb000, trim: 0x2b2f38, bars: [2, 2, 5, 3],
	},
	{
		id: 'stiletto', name: 'Stiletto', shape: 'wedge', tagline: 'Fastest flat out. Brake early.',
		top: 81, accel: 20, grip: 26.5, brake: 38, mass: 1.1, offroad: 0.4, driftCharge: 1.05,
		paint: 0x8b5cff, trim: 0x101018, bars: [5, 2, 3, 3],
	},
	{
		id: 'pipit', name: 'Pipit', shape: 'bubble', tagline: 'Bubble hatch. Boosts hard.',
		top: 68, accel: 24, grip: 28, brake: 42, mass: 0.95, offroad: 0.55, driftCharge: 1.55,
		paint: 0x19c8b9, trim: 0xf4efe2, bars: [2, 4, 2, 5],
	},
	{
		id: 'gecko', name: 'Gecko', shape: 'buggy', tagline: 'Dune buggy. Cuts anything.',
		top: 67, accel: 22.5, grip: 27.5, brake: 41, mass: 1.05, offroad: 0.9, driftCharge: 1.2,
		paint: 0x7ed321, trim: 0x23262e, bars: [2, 3, 3, 4],
	},
	{
		id: 'anvil', name: 'Anvil', shape: 'roadster', tagline: 'Hot rod. All shove, wild tail.',
		top: 74, accel: 25.5, grip: 25, brake: 35, mass: 1.3, offroad: 0.45, driftCharge: 1.35,
		paint: 0xd1121f, trim: 0x111114, bars: [4, 1, 4, 4],
	},
	{
		id: 'courier', name: 'Courier', shape: 'van', tagline: 'Box van. Big brakes, heavy.',
		top: 69, accel: 19.5, grip: 28, brake: 46, mass: 1.5, offroad: 0.6, driftCharge: 0.95,
		paint: 0x2f7bff, trim: 0xffffff, bars: [2, 3, 4, 2],
	},
	{
		id: 'halcyon', name: 'Halcyon', shape: 'prototype', tagline: 'Finned prototype. Late braker.',
		top: 77, accel: 19, grip: 29.5, brake: 47, mass: 0.95, offroad: 0.35, driftCharge: 0.75,
		paint: 0xf2f4f8, trim: 0x1463ff, bars: [4, 4, 2, 1],
	},
];

export const carById = (id) => CARS.find((c) => c.id === id) ?? CARS[0];
