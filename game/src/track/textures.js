// Textures painted on canvases at load time: asphalt, the chequered line, signs and soft puffs.

import * as THREE from 'three';
import { createRandom } from '../core/random.js';

function canvasTexture(width, height, paint, repeat = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export const asphaltTexture = (base) => canvasTexture(256, 512, (g, w, h) => {
  const random = createRandom(77);
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = random() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.11)';
    g.fillRect(random() * w, random() * h, 2 + random() * 2, 2 + random() * 3);
  }
  // The rubbered-in racing grooves, then the edge lines and the centre dashes.
  g.fillStyle = 'rgba(0,0,0,0.10)';
  g.fillRect(w * 0.22, 0, w * 0.17, h);
  g.fillRect(w * 0.61, 0, w * 0.17, h);
  g.fillStyle = '#eef1f5';
  g.fillRect(6, 0, 7, h);
  g.fillRect(w - 13, 0, 7, h);
  g.fillRect(w / 2 - 3, 0, 6, h * 0.45);
}, true);

export const chequerTexture = (cols, rows) => canvasTexture(cols * 32, rows * 32, (g) => {
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      g.fillStyle = (x + y) % 2 ? '#101114' : '#ffffff';
      g.fillRect(x * 32, y * 32, 32, 32);
    }
  }
});

/** A board with big lettering; lines is a list of [text, size, colour]. */
export const signTexture = (width, height, back, lines, frame) => canvasTexture(width, height, (g, w, h) => {
  g.fillStyle = back;
  g.fillRect(0, 0, w, h);
  if (frame) {
    g.strokeStyle = frame;
    g.lineWidth = 12;
    g.strokeRect(8, 8, w - 16, h - 16);
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const total = lines.reduce((sum, l) => sum + l[1], 0);
  let y = (h - total) / 2;
  for (const [text, size, tint] of lines) {
    g.fillStyle = tint;
    g.font = `italic 900 ${size * 0.92}px "Arial Black", Arial, sans-serif`;
    g.fillText(text, w / 2, y + size / 2, w - 40);
    y += size;
  }
});

/** Arrows pointing the way a corner turns, as seen by a driver arriving at it. */
export const chevronTexture = (turnsLeft) => canvasTexture(256, 128, (g, w, h) => {
  g.fillStyle = '#ffcc00';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#141414';
  const dir = turnsLeft ? -1 : 1;
  for (let i = 0; i < 3; i++) {
    const x = 44 + i * 84;
    g.beginPath();
    g.moveTo(x - 24 * dir, 12);
    g.lineTo(x + 26 * dir, h / 2);
    g.lineTo(x - 24 * dir, h - 12);
    g.lineTo(x + 2 * dir, h - 12);
    g.lineTo(x + 52 * dir, h / 2);
    g.lineTo(x + 2 * dir, 12);
    g.fill();
  }
});

/** A tower facade at night: rows of windows, most of them dark, some lit in the given tints. */
export const windowTexture = (seed, tints) => canvasTexture(128, 256, (g, w, h) => {
  const random = createRandom(seed + 140);
  g.fillStyle = '#161032';
  g.fillRect(0, 0, w, h);
  for (let y = 8; y < h - 8; y += 16) {
    for (let x = 8; x < w - 8; x += 20) {
      g.fillStyle = random() < 0.42 ? random.pick(tints) : '#2a2154';
      g.fillRect(x, y, 12, 8);
    }
  }
}, true);

export const puffTexture = () =>canvasTexture(64, 64, (g) => {
  const fade = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  fade.addColorStop(0, 'rgba(255,255,255,1)');
  fade.addColorStop(0.55, 'rgba(255,255,255,0.6)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
});
