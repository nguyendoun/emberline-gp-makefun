// Stormbreak Quay: the rain race, on a flooded dockside with harbour cranes.

export default {
  id: 'stormbreak', name: 'Stormbreak Quay', land: 'coast', laps: 3, grip: 0.76, weather: 'rain', night: true,
  tagline: 'Rain race · wet grip · spray',
  points: [
    [-60, -150, 2], [60, -150, 2], [180, -148, 2], [245, -110, 2], [250, -40, 3], [200, 0, 3],
    [120, 0, 3], [70, 42, 3], [110, 95, 4], [200, 100, 4], [252, 150, 4], [215, 210, 4],
    [120, 228, 3], [0, 202, 3], [-42, 130, 3], [-70, 62, 3], [-130, 52, 3], [-152, 120, 3],
    [-202, 182, 3], [-265, 150, 2], [-272, 60, 2], [-252, -40, 2], [-230, -120, 2], [-160, -148, 2],
  ],
  theme: {
    sky: { top: 0x232c3d, horizon: 0x8794a4, ground: 0x2c4450, sun: 0x56627a, aurora: 0, clouds: 0.95 },
    sunDir: [0.3, 0.7, -0.45], sunColor: 0xc6d6ee, sunPower: 1.25,
    hemiSky: 0xb7c8e0, hemiGround: 0x3c4a44, hemiPower: 1.35, fillPower: 0.7,
    fog: 0x7e8b9b, fogNear: 70, fogFar: 520,
    grass: [0x3f6a48, 0x4a7650, 0x365c42], shore: 0x8d8570, rock: 0x59606a, dust: 0xc8d8e8,
    asphalt: '#262d3a', shoulder: 0x6d7580, wall: [0xffd23f, 0x20242c], kerb: [0xff7a1a, 0xf0f2f5],
    water: 0x2a5566, banner: '#16253d',
  },
};
