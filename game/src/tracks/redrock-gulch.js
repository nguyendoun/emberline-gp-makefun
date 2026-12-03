// Redrock Gulch: a long desert straight into a canyon of stone arches.

export default {
  id: 'redrock', name: 'Redrock Gulch', land: 'canyon', laps: 3, grip: 0.94,
  tagline: 'Canyon · long straight · arches',
  points: [
    [-110, -140, 1], [30, -142, 1], [170, -138, 1], [255, -108, 2], [272, -45, 4], [222, 0, 6],
    [152, -28, 6], [92, -5, 7], [92, 55, 9], [150, 88, 10], [235, 100, 10], [275, 160, 8],
    [232, 218, 6], [135, 212, 5], [30, 155, 4], [-45, 162, 5], [-115, 222, 8], [-218, 212, 10],
    [-260, 140, 9], [-195, 82, 6], [-95, 66, 4], [-72, 10, 3], [-140, -30, 3], [-262, -34, 2],
    [-305, -92, 1], [-238, -134, 1],
  ],
  theme: {
    sky: { top: 0x3f55b5, horizon: 0xffbe78, ground: 0xa8603a, sun: 0xffe2a0, aurora: 0, clouds: 0.55 },
    sunDir: [-0.6, 0.55, -0.35], sunColor: 0xffdcb0, sunPower: 2.9,
    hemiSky: 0xe6d6ff, hemiGround: 0xd08252, hemiPower: 1.35, fillPower: 0.55,
    fog: 0xf2ab7e, fogNear: 200, fogFar: 950,
    grass: [0xeaa05a, 0xdb8c4a, 0xf3b46a], shore: 0xe9b36c, rock: 0xbd5530, dust: 0xd79660,
    asphalt: '#55565c', shoulder: 0xf0c27c, wall: [0xfff2d6, 0xd0432a], kerb: [0xffc93c, 0x35283a],
    water: null, banner: '#6b1d12',
  },
};
