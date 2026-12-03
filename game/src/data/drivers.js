// The eleven rivals: each has a car, a paint of its own and a temper.
// pace scales the corner speeds it dares, lane is its favourite side of the road,
// aggression is how little it cares about running into you.

const rival = (name, car, paint, pace, lane, aggression) => ({ name, car, paint, pace, lane, aggression });

export const RIVALS = [
  rival('Vesper', 'stiletto', 0xf2f4f8, 1.03, 0.2, 0.6),
  rival('Marrow', 'bullock', 0x2f9e44, 0.995, -0.5, 1.0),
  rival('Juniper', 'pipit', 0xff6fb5, 1.015, 0.55, 0.3),
  rival('Okapi', 'kestrel', 0x1d6bff, 1.0, -0.2, 0.5),
  rival('Brisk', 'gecko', 0xd7f000, 0.99, -0.65, 0.4),
  rival('Calder', 'anvil', 0xff6a00, 0.98, 0.65, 0.8),
  rival('Sable', 'courier', 0x3a3f4c, 0.975, 0.0, 0.7),
  rival('Ibis', 'halcyon', 0x00d2e6, 1.02, -0.35, 0.4),
  rival('Fennec', 'gecko', 0xffd23f, 0.985, 0.35, 0.6),
  rival('Quill', 'courier', 0x9b3df0, 0.97, -0.1, 0.5),
  rival('Rook', 'anvil', 0x12141a, 0.99, 0.45, 0.9),
];
