// A projection of twisting floor plates, echoing the tower on the other side.
(() => {
  const canvas = document.querySelector('#model');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { PI, sin, cos } = Math;

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const density = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * density;
    canvas.height = h * density;
    ctx.setTransform(density, 0, 0, density, 0, 0);
    let seed = 1340;
    function random() {
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < w * h / 510; i++) {
      const x = random() * w, y = random() * h, r = .3 + 1.45 * random() ** 6;
      ctx.fillStyle = random() > .27 ? '#d6e5ff' : '#f9d5a5';
      ctx.globalAlpha = .18 + .78 * random();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * PI);
      ctx.fill();
      if (r > 1.56) {
        ctx.globalAlpha *= .44;
        ctx.fillRect(x - 5, y, 10, .65);
        ctx.fillRect(x, y - 5, .65, 10);
      }
    }

    // Work in the model's coordinates, with the origin at its center.
    const portrait = window.matchMedia('(max-aspect-ratio: 9/10), (max-width: 650px) and (orientation: portrait)').matches;
    const unit = Math.min(w / 430, h / (portrait ? 758 : 735));
    ctx.translate(w / 2, h * (portrait ? .38 : .45));
    ctx.scale(unit, unit);
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(0, 0, 5, 0, 0, 210);
    glow.addColorStop(0, '#d6a86e35');
    glow.addColorStop(1, '#eab07300');
    ctx.fillStyle = glow;
    ctx.fillRect(-210, -210, 420, 420);
    ctx.lineWidth = .7;
    for (const [radius, tilt] of [[191, -.32], [232, -.32], [232, .34]]) {
      ctx.save();
      ctx.rotate(tilt);
      ctx.strokeStyle = '#e0edff46';
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * .35, 0, 0, 2 * PI);
      ctx.stroke();
      for (let i = 0; i < 80; i++) {
        const a = random() * 2 * PI;
        const x = radius * cos(a), y = radius * .35 * sin(a);
        if (Math.abs(x) < 70) continue;
        ctx.beginPath();
        ctx.arc(x, y + random() * 5, random() ** 7 * 2 + .35, 0, 2 * PI);
        ctx.fillStyle = '#e1eaffbb';
        ctx.fill();
      }
      ctx.restore();
    }

    const floors = 38;
    function corner(level, side) {
      const t = level / floors, a = .16 + t * 1.18 + side * PI / 2;
      return [78 * cos(a), (0.5 - t) * 317 + 25 * sin(a)];
    }
    function line(points, stroke, width) {
      ctx.beginPath();
      for (const p of points) ctx.lineTo(...p);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#ffc58480';
    ctx.shadowBlur = 4;
    for (let level = 0; level <= floors; level++) {
      const outline = Array.from({length: 5}, (_, j) => corner(level, j));
      const edge = level === 0 || level === floors;
      line(outline, edge ? '#ffe4ba' : '#f4c996b8', edge ? 1.6 : .88);
    }
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i < 6; i++) {
        const rib = Array.from({length: floors + 1}, (_, level) => {
          const a = corner(level, side), b = corner(level, side + 1);
          return a.map((n, k) => n + (b[k] - n) * i / 6);
        });
        line(rib, i === 0 ? '#ffe5c0' : '#e5c59777', i === 0 ? 1.45 : .55);
      }
    }
  }
  draw();
  window.addEventListener('resize', draw);
})();
