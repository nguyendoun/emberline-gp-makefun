// Neon Docklands: a night street circuit of square corners between lit towers.

export default {
  id: 'neon', name: 'Neon Docklands', land: 'city', laps: 3, grip: 0.97, night: true,
  tagline: 'Night city · square corners',
  points: [
    [-100, -170, 2], [40, -170, 2], [180, -170, 2], [240, -158, 2], [258, -108, 2], [255, -30, 2],
    [228, 8, 2], [160, 18, 2], [98, 24, 2], [78, 62, 2], [82, 122, 2], [112, 150, 2],
    [190, 152, 2], [240, 172, 2], [246, 226, 2], [202, 250, 2], [90, 250, 2], [-60, 248, 2],
    [-100, 228, 2], [-108, 170, 2], [-112, 102, 2], [-136, 76, 2], [-200, 70, 2], [-250, 52, 2],
    [-262, 0, 2], [-258, -90, 2], [-240, -148, 2], [-190, -170, 2],
  ],
  theme: {
    sky: { top: 0x070418, horizon: 0x6a2478, ground: 0x150c28, sun: 0xffb4e8, aurora: 0, clouds: 0.25 },
    sunDir: [0.4, 0.55, 0.5], sunColor: 0xd0b8ff, sunPower: 1.4,
    hemiSky: 0x9c88ff, hemiGround: 0x4a2a5c, hemiPower: 1.25, fillPower: 0.75,
    fog: 0x34185a, fogNear: 110, fogFar: 640,
    grass: [0x241e3a, 0x2c2548, 0x1e1932], shore: 0x241e3a, rock: 0x302848, dust: 0x8c80b0,
    asphalt: '#2b2d40', shoulder: 0x4a3d72, wall: [0xff2fa0, 0x22dcff], kerb: [0xff2fa0, 0xffffff],
    water: 0x140f30, banner: '#3a0b52',
  },
};
