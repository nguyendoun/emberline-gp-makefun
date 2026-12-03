// Amberwood Ring: flowing autumn sweepers past a working windmill.

export default {
  id: 'amberwood', name: 'Amberwood Ring', land: 'forest', laps: 3, grip: 0.95,
  tagline: 'Autumn forest · fast S-bends',
  points: [
    [-80, -130, 3], [50, -135, 3], [150, -112, 5], [200, -52, 8], [270, -30, 10], [302, 40, 12],
    [262, 108, 11], [180, 105, 9], [130, 150, 8], [150, 218, 9], [90, 264, 10], [0, 240, 9],
    [-30, 170, 7], [-100, 130, 6], [-180, 160, 7], [-252, 124, 8], [-240, 50, 6], [-170, 20, 4],
    [-190, -40, 3], [-262, -72, 3], [-248, -134, 3], [-170, -146, 3],
  ],
  theme: {
    sky: { top: 0x3478c8, horizon: 0xffe0b0, ground: 0x8a6a3a, sun: 0xffeab8, aurora: 0, clouds: 0.6 },
    sunDir: [0.6, 0.5, -0.3], sunColor: 0xffe2b4, sunPower: 2.7,
    hemiSky: 0xd4e4ff, hemiGround: 0x8a7034, hemiPower: 1.15, fillPower: 0.8,
    fog: 0xf0d2a8, fogNear: 160, fogFar: 820,
    grass: [0x8f9a3a, 0xb09a3c, 0x7a8a36], shore: 0xc4a860, rock: 0x7e6a52, dust: 0xc09a5c,
    asphalt: '#4a484c', shoulder: 0xc7a264, wall: [0xfff0d8, 0x2e6b4a], kerb: [0x2e6b4a, 0xfff0d8],
    water: null, banner: '#4a2a10',
  },
};
