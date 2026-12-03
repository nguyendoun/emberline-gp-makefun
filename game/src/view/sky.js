// The sky dome: a gradient with a sun or moon, painted clouds and, in the north, an aurora.

import * as THREE from 'three';

const vertex = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 topColor, horizonColor, groundColor, sunColor, sunDirection;
  uniform float aurora, clouds;
  varying vec3 vDirection;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float billow(vec2 p) { return noise(p) * 0.55 + noise(p * 2.3) * 0.3 + noise(p * 5.1) * 0.15; }

  void main() {
    vec3 d = normalize(vDirection);
    vec3 col = mix(horizonColor, topColor, pow(clamp(d.y * 1.9, 0.0, 1.0), 0.72));
    if (d.y < 0.0) col = mix(horizonColor, groundColor, clamp(-d.y * 6.0, 0.0, 1.0));
    float toSun = max(dot(d, normalize(sunDirection)), 0.0);
    col += sunColor * (pow(toSun, 900.0) * 1.6 + pow(toSun, 12.0) * 0.22);

    vec2 plane = d.xz / (d.y + 0.16);
    float puff = smoothstep(0.52, 0.8, billow(plane * 1.35)) * smoothstep(0.015, 0.12, d.y);
    col = mix(col, mix(vec3(1.0), sunColor, 0.45), puff * clouds);

    if (aurora > 0.0) {
      float angle = atan(d.z, d.x);
      float curtain = noise(vec2(angle * 5.0, 1.0)) * 0.16 + sin(angle * 3.0) * 0.05;
      float band = smoothstep(0.0, 0.05, d.y - 0.1 - curtain) * (1.0 - smoothstep(0.04, 0.34, d.y - 0.1 - curtain));
      float rays = 0.45 + 0.55 * noise(vec2(angle * 46.0, d.y * 3.0));
      col += mix(vec3(0.15, 1.0, 0.6), vec3(0.6, 0.3, 1.0), smoothstep(0.18, 0.42, d.y)) * band * rays * aurora * 0.9;
      float star = step(0.9965, hash(floor(vec2(angle * 190.0, d.y * 260.0))));
      col += star * smoothstep(0.05, 0.3, d.y) * 0.8;
    }
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

export function buildSky(theme) {
  const { sky } = theme;
  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(sky.top) },
      horizonColor: { value: new THREE.Color(sky.horizon) },
      groundColor: { value: new THREE.Color(sky.ground) },
      sunColor: { value: new THREE.Color(sky.sun) },
      sunDirection: { value: new THREE.Vector3(...theme.sunDir) },
      aurora: { value: sky.aurora },
      clouds: { value: sky.clouds },
    },
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 40, 24), material);
  dome.frustumCulled = false;
  dome.renderOrder = -1;
  return dome;
}
