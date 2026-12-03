// Frostpine Pass: icy night switchbacks under an aurora.

export default {
  id: 'frostpine', name: 'Frostpine Pass', land: 'snow', laps: 3, grip: 0.82, night: true, weather: 'snow',
  tagline: 'Night snow · switchbacks',
  points: [
    [-90, -180, 2], [40, -182, 3], [155, -172, 5], [225, -125, 8], [205, -68, 10], [110, -52, 11],
    [28, -42, 12], [-5, 0, 13], [35, 42, 15], [130, 40, 16], [232, 62, 18], [255, 125, 19],
    [205, 175, 20], [105, 162, 18], [38, 118, 16], [-45, 108, 15], [-92, 152, 14], [-105, 212, 13],
    [-172, 235, 12], [-232, 185, 10], [-225, 85, 8], [-162, 38, 7], [-172, -22, 5], [-252, -68, 4],
    [-262, -145, 2], [-190, -178, 2],
  ],
  theme: {
    sky: { top: 0x050a22, horizon: 0x35528c, ground: 0x1b2748, sun: 0xdfe9ff, aurora: 1, clouds: 0.2 },
    sunDir: [-0.35, 0.62, -0.5], sunColor: 0xbcd2ff, sunPower: 1.9,
    hemiSky: 0x8fb2ff, hemiGround: 0x42547d, hemiPower: 1.15, fillPower: 0.6,
    fog: 0x2b416f, fogNear: 150, fogFar: 760,
    grass: [0xdbe8fb, 0xc7d8f2, 0xeef5ff], shore: 0xaec4e6, rock: 0x55648a, dust: 0xf0f6ff,
    asphalt: '#39425a', shoulder: 0xb9cbea, wall: [0xf3f8ff, 0xff7a1a], kerb: [0x2dd4ff, 0xf5faff],
    water: null, banner: '#0b1f4d',
  },
};
