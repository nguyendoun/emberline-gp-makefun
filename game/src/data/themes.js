// The look of each landscape: sky, light, ground paint and roadside colours.

export const THEMES = {
  coast: {
    sky: { top: 0x1667c9, horizon: 0xbfe8ff, ground: 0x3d8fb0, sun: 0xfff3cf, aurora: 0, clouds: 0.75 },
    sunDir: [0.45, 0.72, 0.35], sunColor: 0xfff1d6, sunPower: 2.5,
    hemiSky: 0xbfe3ff, hemiGround: 0x6d8a4a, hemiPower: 1.0,
    fog: 0xbfe4f8, fogNear: 180, fogFar: 900,
    grass: [0x63b445, 0x7cc94e, 0x55a343], shore: 0xf0d99a, rock: 0x9a8f7c,
    asphalt: '#4a4f5a', shoulder: 0xd9c188, wall: [0xf4f6fa, 0x1f6fd1], kerb: [0xe8332c, 0xfafafa],
    water: 0x1893b8, banner: '#0d3b7a', accent: '#ffd23f',
  },
  canyon: {
    sky: { top: 0x3b2a78, horizon: 0xffa45c, ground: 0x8a4326, sun: 0xffd07a, aurora: 0, clouds: 0.5 },
    sunDir: [-0.72, 0.34, 0.45], sunColor: 0xffc48a, sunPower: 2.9,
    hemiSky: 0xc9a6ff, hemiGround: 0xa3552f, hemiPower: 0.95,
    fog: 0xe9906a, fogNear: 170, fogFar: 850,
    grass: [0xd98747, 0xc9743c, 0xe39a55], shore: 0xe9b36c, rock: 0xa84527,
    asphalt: '#46414a', shoulder: 0xe0a763, wall: [0xf6e6c8, 0xc23b22], kerb: [0xf7b32b, 0x2b2230],
    water: null, banner: '#6b1d12', accent: '#ffb000',
  },
  snow: {
    sky: { top: 0x050a22, horizon: 0x35528c, ground: 0x1b2748, sun: 0xdfe9ff, aurora: 1, clouds: 0.2 },
    sunDir: [-0.35, 0.62, -0.5], sunColor: 0xbcd2ff, sunPower: 1.9,
    hemiSky: 0x8fb2ff, hemiGround: 0x42547d, hemiPower: 1.15,
    fog: 0x2b416f, fogNear: 150, fogFar: 760,
    grass: [0xdbe8fb, 0xc7d8f2, 0xeef5ff], shore: 0xaec4e6, rock: 0x55648a,
    asphalt: '#39425a', shoulder: 0xb9cbea, wall: [0xf3f8ff, 0xff7a1a], kerb: [0x2dd4ff, 0xf5faff],
    water: null, banner: '#0b1f4d', accent: '#5ef2c4',
  },
};
