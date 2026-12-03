// The map in the corner: the circuit's true shape, the chequered line and a dot for every car.

export function createMinimap(canvas) {
  const g = canvas.getContext('2d');
  let project = null;
  let outline = null;

  return {
    setPath(path) {
      const { minX, maxX, minZ, maxZ } = path.bounds;
      const pad = 16;
      const scale = Math.min((canvas.width - pad * 2) / (maxX - minX), (canvas.height - pad * 2) / (maxZ - minZ));
      const midX = (minX + maxX) / 2, midZ = (minZ + maxZ) / 2;
      // Seen from above with the start straight running the same way the driver first looks.
      project = (x, z) => [canvas.width / 2 - (x - midX) * scale, canvas.height / 2 - (z - midZ) * scale];
      outline = new Path2D();
      path.samples.forEach((s, i) => outline[i ? 'lineTo' : 'moveTo'](...project(s.x, s.z)));
      outline.closePath();
    },
    draw(race, ghostAt) {
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.lineJoin = 'round';
      g.strokeStyle = 'rgba(0,0,0,0.65)';
      g.lineWidth = 12;
      g.stroke(outline);
      g.strokeStyle = '#f4f7fb';
      g.lineWidth = 6;
      g.stroke(outline);

      const start = race.path.samples[0];
      const [sx, sy] = project(start.x, start.z);
      for (let i = -2; i < 2; i++) {
        for (let k = 0; k < 2; k++) {
          g.fillStyle = (i + k) % 2 ? '#111' : '#ffd23f';
          g.fillRect(sx + k * 4 - 4, sy + i * 4, 4, 4);
        }
      }
      if (ghostAt) {
        g.fillStyle = 'rgba(140,230,255,0.75)';
        g.beginPath();
        g.arc(...project(ghostAt.x, ghostAt.z), 4, 0, 7);
        g.fill();
      }
      for (const entry of [...race.entries.filter((e) => !e.isPlayer), race.player]) {
        const [x, y] = project(entry.car.x, entry.car.z);
        g.fillStyle = entry.isPlayer ? '#ffe23a' : `#${entry.paint.toString(16).padStart(6, '0')}`;
        g.strokeStyle = '#0a0d14';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x, y, entry.isPlayer ? 7 : 4.5, 0, 7);
        g.fill();
        g.stroke();
      }
    },
  };
}
