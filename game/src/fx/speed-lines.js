// Streaks rushing out from the vanishing point and the boost's blue edge glow, drawn over the
// 3D view together with the weather.

import { createRandom } from '../core/random.js';
import { createFallingWeather } from '../weather/falling-weather.js';
import { clamp, smooth } from '../core/math.js';

export function createSpeedLines(canvas) {
  const g = canvas.getContext('2d');
  const random = createRandom(5);
  const streaks = Array.from({ length: 110 }, () => ({ angle: random() * Math.PI * 2, at: random(), len: random.range(0.5, 1.4), width: random.range(1, 3.4) }));
  const weatherFall = createFallingWeather();

  return {
    draw(speed, boosting, weather, dt) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      // Reallocating the canvas every frame is costly: only follow real size changes.
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      g.clearRect(0, 0, w, h);
      weatherFall(g, w, h, weather, Math.abs(speed), dt);
      const force = clamp(smooth(34, 74, speed) + (boosting ? 0.55 : 0), 0, 1.3);
      if (force <= 0.02) return;
      const cx = w / 2, cy = h * 0.46, reach = Math.hypot(w, h) / 2;
      if (boosting) {
        const glow = g.createRadialGradient(cx, cy, reach * 0.45, cx, cy, reach);
        glow.addColorStop(0, 'rgba(40,150,255,0)');
        glow.addColorStop(1, 'rgba(60,170,255,0.5)');
        g.fillStyle = glow;
        g.fillRect(0, 0, w, h);
      }
      for (const s of streaks) {
        s.at = (s.at + dt * (0.9 + force * 1.5)) % 1;
        const near = 0.48 + s.at * 0.55;
        const far = near + 0.1 * s.len * (0.4 + force);
        const cos = Math.cos(s.angle), sin = Math.sin(s.angle);
        g.strokeStyle = boosting ? `rgba(170,228,255,${0.6 * s.at + 0.15})` : `rgba(255,255,255,${0.4 * s.at * force})`;
        g.lineWidth = s.width * (0.5 + s.at);
        g.beginPath();
        g.moveTo(cx + cos * near * reach, cy + sin * near * reach);
        g.lineTo(cx + cos * far * reach, cy + sin * far * reach);
        g.stroke();
      }
    },
  };
}
