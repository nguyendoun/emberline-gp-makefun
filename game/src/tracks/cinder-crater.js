// Cinder Crater: black rock and lava at dusk, two hairpins folded into the rim.

export default {
  id: 'cinder', name: 'Cinder Crater', land: 'volcano', laps: 3, grip: 0.9,
  tagline: 'Volcano dusk · twin hairpins',
  points: [
    [-90, -200, 4], [50, -205, 4], [160, -180, 6], [236, -110, 9], [250, -22, 12], [202, 22, 12],
    [120, 8, 11], [78, 52, 11], [112, 100, 13], [210, 110, 15], [236, 170, 16], [176, 226, 15],
    [60, 246, 13], [-70, 236, 12], [-168, 196, 11], [-176, 126, 10], [-100, 96, 9], [-84, 40, 8],
    [-140, 8, 7], [-230, 30, 7], [-272, -30, 6], [-256, -130, 5], [-190, -186, 4],
  ],
  theme: {
    sky: { top: 0x1c1030, horizon: 0xf06a30, ground: 0x2a1418, sun: 0xffb060, aurora: 0, clouds: 0.5 },
    sunDir: [-0.7, 0.3, 0.4], sunColor: 0xffa466, sunPower: 2.6,
    hemiSky: 0xd4b0e8, hemiGround: 0xb05434, hemiPower: 1.65, fillPower: 1.0,
    fog: 0x8a3c38, fogNear: 150, fogFar: 760,
    grass: [0x3d3038, 0x4a383a, 0x31272e], shore: 0x52383a, rock: 0x221a22, dust: 0x8a6a64,
    asphalt: '#383640', shoulder: 0x6a4a46, wall: [0xf2e6da, 0xe0481e], kerb: [0xff8a1a, 0x1c161c],
    water: null, banner: '#4a120c',
  },
};
