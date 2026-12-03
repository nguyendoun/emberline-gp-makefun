// Saltmirror Flats: two huge straights on white salt, ending in heavy braking for the hairpins.

export default {
  id: 'saltmirror', name: 'Saltmirror Flats', land: 'salt', laps: 3, grip: 0.9,
  tagline: 'Salt flats · flat out, brake hard',
  points: [
    [-120, -90, 1], [40, -92, 1], [112, -90, 1], [146, -56, 1], [190, -62, 1], [226, -94, 1],
    [296, -88, 1], [322, -30, 1], [296, 28, 1], [250, 30, 1], [172, 24, 1], [76, 58, 1], [52, 128, 1], [92, 198, 1], [50, 250, 1], [-40, 242, 1],
    [-90, 172, 1], [-134, 94, 1], [-232, 72, 1], [-308, 36, 1], [-314, -40, 1], [-250, -86, 1],
  ],
  theme: {
    sky: { top: 0x1d5fd0, horizon: 0xd8f2ff, ground: 0xbfd0dc, sun: 0xffffff, aurora: 0, clouds: 0.45 },
    sunDir: [-0.3, 0.75, 0.5], sunColor: 0xfff8e8, sunPower: 2.2,
    hemiSky: 0xcfe6ff, hemiGround: 0xc8b8a8, hemiPower: 0.95, fillPower: 0.7,
    fog: 0xd6ecfa, fogNear: 220, fogFar: 1100,
    grass: [0xe4e6ea, 0xd8dce4, 0xeef0f2], shore: 0xd8dce4, rock: 0xa8765a, dust: 0xffffff,
    asphalt: '#3c404a', shoulder: 0xb9bfca, wall: [0xff5a1f, 0x1b2a4a], kerb: [0x1b2a4a, 0xff5a1f],
    water: null, banner: '#12305c',
  },
};
