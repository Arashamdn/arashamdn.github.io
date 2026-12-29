// Screen coordinates are fractions of the viewport. Depth is continuous.
const sky = $('#stars'),
  ctx = sky.getContext('2d'),
  fog = $('.nebula'),
  rand = rng(4096);
const stars = Array.from({
  length: 2750
}, (_, i) => [rand() * 2.9 - 1.45, rand() * 2.9 - 1.45, rand(), .22 + pow(rand(), 4) * 1.3, rand(), rand()]);
const reduce = matchMedia('(prefers-reduced-motion: reduce)'),
  coarse = matchMedia('(pointer: coarse)');
let W = 0,
  H = 0,
  dpr = 1,
  mobile = false,
  px = 0,
  py = 0,
  mx = 0,
  my = 0;

function resizeSpace () {
  W = innerWidth;
  H = innerHeight;
  mobile = W / H < .92;
  dpr = Math.min(devicePixelRatio, coarse.matches ? 1.25 : 1.8);
  sky.width = Math.round(W * dpr);
  sky.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function starfield (z, focus, time, warp = 0) {
  const density = W * H > 910000 ? 2750 : W * H > 440000 ? 2050 : 1200;
  const cx = focus[0] * W,
    cy = focus[1] * H;
  const offsetX = px * 13,
    offsetY = py * 10;
  const drift = reduce.matches || coarse.matches ? 0 : time * .00024;
  ctx.clearRect(0, 0, W, H);
  const spread = z * .29;
  // Fixed angular coordinates and perspective division bring individual stars past the viewer.
  for (let i = 0; i < density; i++) {
    const [u, v, t, size, a, b] = stars[i];
    const q = 1 - ((t + spread) % 1),
      scale = 1 / (.085 + 2.55 * q);
    const x = cx + ((u + .5 - focus[0]) * W + offsetX + sin(b * 31 + drift) * 2) * scale;
    const y = cy + ((v + .5 - focus[1]) * H + offsetY + cos(a * 27 + drift) * 1.7) * scale;
    if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
    const r = clamp(size * pow(scale, .7), .38, 2.4);
    const bright = (.38 + .5 * b + .1 * sin(drift * 2 + a * 235)) * Math.min(1, 11 * q, 11 * (1 - q));
    ctx.globalAlpha = bright;
    ctx.fillStyle = a < .17 ? '#f8c898' : a > .54 ? '#b8d5fa' : '#f6f7fb';
    if (warp > .018 && size > .69) {
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = r * .62;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (x - cx) * warp * .041, y + (y - cy) * warp * .041);
      ctx.stroke();
    } else ctx.fillRect(x, y, r, r);
    if (r > 1.17) {
      ctx.globalAlpha = bright * .1;
      ctx.beginPath();
      ctx.arc(x + .5 * r, y + .5 * r, r * 2.35, 0, TAU);
      ctx.fill();
      if (r > 1.62) {
        ctx.globalAlpha = bright * .56;
        ctx.fillRect(x - 2 * r, y, r * 5, .66);
        ctx.fillRect(x, y - 2 * r, .66, r * 5)
      }
    }
  }
  ctx.globalAlpha = 1;
  if (!coarse.matches) {
    fog.style.transform = 'translate3d(' + ((.5 - focus[0]) * 4 + px * .6) + '%, ' + ((.5 - focus[1]) * 4 + py * .6) + '%,0) scale(' + (1 + .037 * sin(spread * TAU)) + ')';
  }
}

function cluster (key, files, angle) {
  // One sprite contains the decorative thumbnails, 14 per row. Full images load only on approach.
  const row = ['projects', 'timeline', 'about', 'architecture', 'research', 'interiors', 'urban', 'fabrication', 'mentors', 'firms'].indexOf(key);
  const random = rng(key.charCodeAt(1) * 117 + key.length * 37);
  const pts = [],
    pictures = [];
  const n = Math.max(Math.min(files.length, 14), 10);
  for (let i = 0; i < n; i++) {
    const t = i / n * TAU + random() * .23;
    let y = sin(t) * (.56 + random() * .35);
    let x = cos(t) * (.66 + random() * .28);
    if (Math.abs(x) < .31) x = (x < 0 ? -1 : 1) * (.32 + random() * .12);
    y += x * angle * .021;
    const file = files[i % files.length],
      size = .49 + random() * .68;
    const html = key === 'contact' ? glyph(file.slice(1)) : '<span class="satellite" style="background-position:' + i * 100 / 13 + '% ' + row * 100 / 9 + '%"></span>';
    pictures.push('<span class="moon" style="--s:' + size + ';--a:' + (.23 + random() * .28) + ';left:' + (50 + x * 51) + '%;top:' + (50 + y * 49) + '%;--lag:-' + (random() * 17) + 's">' + html + '</span>');
  }
  const specks = coarse.matches ? 54 : 148;
  for (let i = 0; i < specks; i++) {
    let x = (random() - .5) * 95,
      y = (random() - .5) * 80;
    y *= Math.max(.15, 1 - x * x / 2400);
    y += x * angle * .035;
    if (abs(x) < 9 && abs(y) < 22) continue;
    let size = pow(random(), 3) * 2.1 + .5;
    pts.push('<circle cx="' + (50 + x) + '" cy="' + (50 + y) + '" r="' + (size * .27) + '" opacity="' + (.25 + random() * .68) + '"/>');
  }
  return '<div class="cloud" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="currentColor">' + pts.join('') + '</svg>' +
    '<i style="transform:rotate(' + angle + 'deg)"></i><i style="transform:rotate(' + (angle - 6) + 'deg) scale(.73)"></i>' + pictures.join('') + '</div>';
}

function portalText (sentence) {
  const text = sentence + '  ·  ';
  const repeat = sentence.length > 29 ? 2 : 3;
  return '<svg class="portal-text" viewBox="0 0 500 500" aria-hidden="true">' +
    '<defs><path id="loop" d="M250,250m-203,0a203,203 0 1,1 406,0a203,203 0 1,1 -406,0"/></defs>' +
    '<text fill="currentColor" font-size="' + (repeat === 2 ? 20 : 22) + '" letter-spacing="2"><textPath href="#loop" textLength="1274" lengthAdjust="spacingAndGlyphs">' + escapeHTML(text.repeat(repeat).toUpperCase()) + '</textPath></text></svg>';
}

function portalTorus () {
  let rings = '';
  for (let i = 0; i < 50; i++) {
    const t = i / 49,
      r = 37 + 145 * pow(t, 1.65),
      x = 250 + 18 * cos(t * 5.7) * (1 - t),
      y = 250 + 18 * sin(t * 5.7) * (1 - t);
    rings += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + r * (.78 + .22 * t) + '" transform="rotate(' + (t * 210) + ' ' + x + ' ' + y + ')" opacity="' + (.08 + .52 * t * t) + '"/>';
  }
  return '<svg viewBox="0 0 500 500" class="torus" fill="none" stroke="currentColor" stroke-width=".92">' + rings + '</svg>'
}
