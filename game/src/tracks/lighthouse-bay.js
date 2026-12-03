// Lighthouse Bay: a sunny island lap round a striped lighthouse.
// points are [x, z, height] control points of a closed loop; the start line sits on the first.

export default {
  id: 'lighthouse', name: 'Lighthouse Bay', land: 'coast', laps: 3, grip: 1,
  tagline: 'Island · headland hairpin',
  points: [
    [-70, -160, 2], [40, -162, 2], [140, -155, 2], [215, -130, 3], [245, -75, 5], [220, -15, 6],
    [155, 12, 5], [122, 65, 6], [155, 122, 9], [232, 150, 12], [262, 200, 13], [220, 238, 13],
    [140, 218, 11], [62, 172, 8], [-15, 178, 6], [-80, 228, 5], [-172, 222, 4], [-212, 152, 4],
    [-152, 100, 5], [-135, 40, 6], [-200, 8, 5], [-262, -45, 3], [-252, -120, 2], [-180, -155, 2],
  ],
  theme: {
    sky: { top: 0x1667c9, horizon: 0xbfe8ff, ground: 0x3d8fb0, sun: 0xfff3cf, aurora: 0, clouds: 0.75 },
    sunDir: [0.45, 0.72, 0.35], sunColor: 0xfff1d6, sunPower: 2.5,
    hemiSky: 0xbfe3ff, hemiGround: 0x6d8a4a, hemiPower: 1.0, fillPower: 1.05,
    fog: 0xbfe4f8, fogNear: 180, fogFar: 900,
    grass: [0x63b445, 0x7cc94e, 0x55a343], shore: 0xf0d99a, rock: 0x9a8f7c, dust: 0xcdb682,
    asphalt: '#4a4f5a', shoulder: 0xd9c188, wall: [0xf4f6fa, 0x1f6fd1], kerb: [0xe8332c, 0xfafafa],
    water: 0x1893b8, banner: '#0d3b7a',
  },
};
