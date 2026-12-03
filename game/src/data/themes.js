// The look of each landscape: sky, light, ground paint and roadside colours.

export const THEMES = {
  coast: {
    sky: { top: 0x1667c9, horizon: 0xbfe8ff, ground: 0x3d8fb0, sun: 0xfff3cf, aurora: 0, clouds: 0.75 },
    sunDir: [0.45, 0.72, 0.35], sunColor: 0xfff1d6, sunPower: 2.5,
    hemiSky: 0xbfe3ff, hemiGround: 0x6d8a4a, hemiPower: 1.0, fillPower: 1.05,
    fog: 0xbfe4f8, fogNear: 180, fogFar: 900,
    grass: [0x63b445, 0x7cc94e, 0x55a343], shore: 0xf0d99a, rock: 0x9a8f7c,
    asphalt: '#4a4f5a', shoulder: 0xd9c188, wall: [0xf4f6fa, 0x1f6fd1], kerb: [0xe8332c, 0xfafafa],
    water: 0x1893b8, banner: '#0d3b7a', accent: '#ffd23f',
  },
  canyon: {
    sky: { top: 0x3f55b5, horizon: 0xffbe78, ground: 0xa8603a, sun: 0xffe2a0, aurora: 0, clouds: 0.55 },
    sunDir: [-0.6, 0.55, -0.35], sunColor: 0xffdcb0, sunPower: 2.9,
    hemiSky: 0xe6d6ff, hemiGround: 0xd08252, hemiPower: 1.35, fillPower: 0.55,
    fog: 0xf2ab7e, fogNear: 200, fogFar: 950,
    grass: [0xeaa05a, 0xdb8c4a, 0xf3b46a], shore: 0xe9b36c, rock: 0xbd5530,
    asphalt: '#55565c', shoulder: 0xf0c27c, wall: [0xfff2d6, 0xd0432a], kerb: [0xffc93c, 0x35283a],
    water: null, banner: '#6b1d12', accent: '#ffb000',
  },
  snow: {
    sky: { top: 0x050a22, horizon: 0x35528c, ground: 0x1b2748, sun: 0xdfe9ff, aurora: 1, clouds: 0.2 },
    sunDir: [-0.35, 0.62, -0.5], sunColor: 0xbcd2ff, sunPower: 1.9,
    hemiSky: 0x8fb2ff, hemiGround: 0x42547d, hemiPower: 1.15, fillPower: 0.6,
    fog: 0x2b416f, fogNear: 150, fogFar: 760,
    grass: [0xdbe8fb, 0xc7d8f2, 0xeef5ff], shore: 0xaec4e6, rock: 0x55648a,
    asphalt: '#39425a', shoulder: 0xb9cbea, wall: [0xf3f8ff, 0xff7a1a], kerb: [0x2dd4ff, 0xf5faff],
    water: null, banner: '#0b1f4d', accent: '#5ef2c4',
  },
};
