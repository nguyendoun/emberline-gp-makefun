// Streaks rushing out from the vanishing point, plus drifting snow, drawn over the 3D view.

import { createRandom } from '../core/random.js';
import { clamp, smooth } from '../core/math.js';

export function createSpeedLines(canvas) {
  const g = canvas.getContext('2d');
  const random = createRandom(5);
  const streaks = Array.from({ length: 90 }, () => ({ angle: random() * Math.PI * 2, at: random(), len: random.range(0.5, 1.4), width: random.range(1, 3.2) }));
  const flakes = Array.from({ length: 170 }, () => ({ x: random(), y: random(), r: random.range(0.8, 2.8), fall: random.range(0.04, 0.16) }));

  return {
    draw(speed, boosting, snowing, dt) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      // Reallocating the canvas every frame is costly: only follow real size changes.
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      g.clearRect(0, 0, w, h);
      if (snowing) {
        g.fillStyle = 'rgba(235,244,255,0.75)';
        for (const f of flakes) {
          f.y = (f.y + f.fall * dt) % 1;
          f.x = (f.x + 0.025 * dt) % 1;
          g.beginPath();
          g.arc(f.x * w, f.y * h, f.r, 0, 7);
          g.fill();
        }
      }
      const force = clamp(smooth(36, 76, speed) + (boosting ? 0.55 : 0), 0, 1.3);
      if (force <= 0.02) return;
      const cx = w / 2, cy = h * 0.46, reach = Math.hypot(w, h) / 2;
      for (const s of streaks) {
        s.at = (s.at + dt * (0.9 + force * 1.5)) % 1;
        const near = 0.5 + s.at * 0.55;
        const far = near + 0.07 * s.len * (0.4 + force);
        const cos = Math.cos(s.angle), sin = Math.sin(s.angle);
        g.strokeStyle = boosting ? `rgba(150,220,255,${0.5 * s.at + 0.12})` : `rgba(255,255,255,${0.34 * s.at * force})`;
        g.lineWidth = s.width * (0.5 + s.at);
        g.beginPath();
        g.moveTo(cx + cos * near * reach, cy + sin * near * reach);
        g.lineTo(cx + cos * far * reach, cy + sin * far * reach);
        g.stroke();
      }
    },
  };
}
