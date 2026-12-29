const $ = (s, root = document) => root.querySelector(s),
  $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const pad = n => String(n).padStart(2, '0'),
  clamp = (v, l = 0, h = 1) => Math.min(h, Math.max(l, v));

function smooth (a, b, n) {
  const v = clamp((n - a) / (b - a));
  return v * v * (3 - 2 * v)
}
const mix = (x, y, n) => x + (y - x) * n;
const {
  sin,
  cos,
  PI,
  abs,
  pow,
  exp,
  sqrt
} = Math, TAU = PI * 2;
const escapeHTML = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const icon = (id, cls = '') => '<svg class="icon ' + cls + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
const photo = (path, alt = '') => '<img data-path="' + escapeHTML(path) + '" alt="' + escapeHTML(alt) + '" draggable="false">';

function loadArt (root, priority = 'auto') {
  $$('img[data-path]', root).forEach(im => {
    if (im.hasAttribute('src')) return;
    im.fetchPriority = priority;
    im.decoding = 'async';
    im.src = im.dataset.path
  });
}
const external = (url, label) => '<a target="_blank" rel="noopener noreferrer" href="' + escapeHTML(url) + '">' + escapeHTML(label) + '</a>';
const host = url => new URL(url).hostname.replace(/^www\./, '');
const eyebrow = s => '<div class="eyebrow caps">' + escapeHTML(s) + '</div>';

function rng (seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296
  }
}

function glyph (id) {
  const body = {
    mail: 'M3 5H21V19H3Z M3 6l9 7 9-7',
    phone: 'M4 3h4l2 5-2.6 2.5a15 15 0 0 0 6 6L16 14l5 2v4c0 3-9 0-13.6-4.6S.9 3 4 3Z',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20Z',
    cv: 'M4 2h11l5 5v15H4ZM14 2v6h6M8 12h8m-8 4h6',
    pen: 'M4 21l1-5L18 3l3 3L8 20ZM16 5l3 3',
    plus: 'M3 12h18M12 3v18'
  } [id];
  if (body) return '<svg class="icon" viewBox="0 0 24 24"><path d="' + body + '"/></svg>';
  return '<span class="brand" aria-hidden="true">&#x' + ({
    Twitter: 'f099',
    Facebook: 'f09a',
    LinkedIn: 'f0e1',
    Instagram: 'f16d',
    GitHub: 'f09b'
  } [id] || 'f09b') + ';</span>';
}
// Project architectural sections into the plane of a small emblem.
function model (id) {
  const out = [];
  const pts = (n, f) => Array.from({
    length: n
  }, (_, i) => f(i / (n - 1), i));
  const pt = v => v.map(n => n.toFixed(2)).join(',');
  const draw = (arr, line = 1, opacity = 1, solid = 0, close = false) => out.push('<path d="M' + arr.map(pt).join('L') + (close ? 'Z' : '') + '" stroke="currentColor" stroke-width="' + line + '" stroke-opacity="' + opacity + '" fill="' + (solid ? 'currentColor' : 'none') + '" fill-opacity="' + solid + '"/>');
  const ellipse = (x, y, rx, ry, line = 1, alpha = 1) => draw(pts(49, t => [x + rx * cos(TAU * t), y + ry * sin(TAU * t)]), line, alpha);
  const dot = (x, y, r) => out.push('<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="currentColor"/>');

  function stack (cx, cy, w, h, angle, levels, twist) {
    const section = (t, i) => {
      let a = angle + i * PI / 2 + t * twist;
      return [cx + w * cos(a), cy - h * t + w * .413 * sin(a)];
    };
    for (let j = 0; j <= levels; j++) {
      let t = j / levels;
      draw(pts(4, (_, i) => section(t, i)), j === levels || j === 0 ? 1.38 : .84, .87, j === levels ? .14 : .022, true);
    }
    for (let i = 0; i < 4; i++) draw(pts(26, t => section(t, i)), 1.18, .88);
  }
  if (id === 'projects') {
    stack(50, 82, 32, 63, .15, 16, 1.15);
  } else if (id === 'timeline') {
    for (let i = 0; i < 17; i++) {
      let a = i * TAU / 17;
      draw(pts(31, t => {
        let b = 2 * t - 1,
          r = 4 + 25 * pow(abs(b), 1.45);
        return [50 + r * cos(a + t * .8), 50 + 34 * b + r * .275 * sin(a + t * .8)];
      }), .95, .36 + .56 * (.5 + .5 * sin(a + .5)));
    }
    for (let j of [16, 84]) {
      ellipse(50, j, 29, 8, 1.4);
      ellipse(50, j, 25.4, 6.7, .76, .9)
    }
    for (let k = 0; k < 8; k++) ellipse(50, 82 - k * 1.25, 22 - k * 2.7, 5 - k * .6, .66, .85);
    dot(50, 57, 1.1);
    dot(50, 65, 1);
  } else if (id === 'about' || id === 'mentors') {
    const person = (x, y, s) => {
      for (let i = -4; i <= 4; i++) {
        let a = i / 4;
        ellipse(x, y, s * 17 * sqrt(1 - .97 * a * a), s * 18, .97, 1 - abs(a) * .44);
      }
      for (const v of [-10, 1, 11]) ellipse(x, y + v * s, s * 15, s * 3, .68, .6);
      for (let k = 0; k < 10; k++) {
        const q = k / 10;
        draw(pts(40, u => {
          const a = u * PI;
          return [x + cos(a) * (34 - 13 * q) * s, y + s * (50 - 27 * sin(a) + 7 * q)]
        }), 1, .9);
      }
      draw(pts(28, t => [x + (t - .5) * 68 * s, y + s * (50 + 6 * sin(PI * t))]), 1.2, .9);
    };
    if (id === 'mentors') {
      person(28, 38, .61);
      person(69, 30, .76)
    } else person(50, 29, 1);
  } else if (id === 'contact') {
    const A = [7, 41],
      B = [91, 13],
      C = [67, 87],
      D = [36, 59],
      E = [35, 80],
      F = [50, 68];
    const span = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    draw([A, B, C, D, E, F], 1.45, 1, .047, true);
    draw([A, D, B, F, E], 1.4, .95);
    for (let j = 1; j < 11; j++) {
      draw([span(A, D, j / 11), B], .8, .85);
      draw([span(C, F, j / 11), B], .75, .85)
    }
    draw([B, F, C], 1.3, 1, .085);
  } else if (id === 'architecture' || id === 'firms') {
    stack(33, 69, 20, 34, .19, 7, 0);
    stack(61, 74, 25, 57, -.18, 10, 0);
  } else if (id === 'urban') {
    const p = (u, v) => [50 + 43 * u - 43 * v, 30 + 23 * u + 23 * v];
    for (let i = 0; i <= 6; i++) {
      draw([p(0, i / 6), p(1, i / 6)], 1, .75);
      draw([p(i / 6, 0), p(i / 6, 1)], 1, .75)
    }
    stack(52, 43, 11, 26, .1, 4, 0);
    stack(68, 55, 10, 16, 0, 3, 0);
    stack(36, 57, 9, 10, 0, 2, 0);
  } else if (id === 'interiors') {
    for (let i = 0; i < 11; i++) {
      const v = i / 10,
        x = 13 + 34 * v,
        y = 14 + 25 * v,
        w = 74 - 54 * v,
        h = 76 - 49 * v;
      draw([
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h]
      ], 1.2, 1 - v * .65, 0, true)
    }
    for (const [x, y, a, b] of [
        [13, 14, 47, 39],
        [87, 14, 67, 39],
        [87, 90, 67, 66],
        [13, 90, 47, 66]
      ]) draw([
      [x, y],
      [a, b]
    ], 1.3)
  } else if (id === 'research') {
    for (let i = 0; i < 16; i++) {
      const a = PI * i / 16;
      draw(pts(55, t => [50 + 39 * cos(t * TAU) * cos(a) - 12 * sin(t * TAU) * sin(a), 50 + 39 * cos(t * TAU) * sin(a) + 12 * sin(t * TAU) * cos(a)]), 1, .8);
    }
    dot(50, 50, 2.1);
  } else if (id === 'fabrication') {
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 5; i++) {
        const x = 18 + 16 * i,
          y = 18 + 16 * j;
        const r = 6 + sin(i + j) * 2;
        draw([
          [x - r, y],
          [x, y - 8],
          [x + r, y],
          [x, y + 8]
        ], 1.2, 1, .09, true);
        draw([
          [x, y - 8],
          [x + 2.5, y],
          [x, y + 8]
        ], .8, .72);
      }
  }
  return '<svg class="model" viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + out.join('') + '</svg>';
}
