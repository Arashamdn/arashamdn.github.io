const homeMap = $('#homeMap'),
  hub = $('#hub'),
  journey = $('#journey'),
  exitMap = $('#return'),
  guide = $('#guide'),
  place = $('#place'),
  panel = $('#panel');
const projects = SITE.projects,
  events = SITE.timeline.events,
  people = SITE.team.people,
  firms = SITE.clients.list;
const contacts = [
  ['Email', SITE.email, 'mailto:' + SITE.email, 'mail'],
  ['Phone', SITE.phone, 'tel:' + SITE.phone.replaceAll(' ', ''), 'phone'],
  ['Website', new URL(SITE.url).hostname, SITE.url, 'globe'],
  ...SITE.footer.social.map(c => [c.label, c.label, c.url, c.label])
];
const roots = [
  ['projects', 'Projects', .241, .247, .245, .224, projects.map(p => p.cover), -9],
  ['timeline', 'Timeline', .743, .225, .765, .206, events.map(e => e.image), 11],
  ['about', 'About', .268, .748, .25, .735, people.map(p => p.image).concat(firms.map(f => f.logo)), 13],
  ['contact', 'Contact', .764, .729, .76, .751, contacts.map(c => '@' + c[3]), -13]
];
const categories = [
  ['architecture', 'Architecture', .25, .25, .25, .205],
  ['research', 'Research', .718, .205, .74, .19],
  ['interiors', 'Interiors', .829, .582, .788, .58],
  ['urban', 'Urban Design', .516, .806, .535, .823],
  ['fabrication', 'Fabrication', .154, .654, .199, .63]
];
const catProjects = key => projects.filter(p => p.disciplines.includes(categories.find(c => c[0] === key)[1]));
for (let i = 0; i < categories.length; i++) {
  const c = categories[i];
  c.push(catProjects(c[0]).map(p => p.cover), i % 2 ? 12 : -9);
}
const companions = [
  ['mentors', 'Mentors', .135, .51, .245, .829, people.map(p => p.image), 10],
  ['firms', 'Firms', .865, .51, .765, .829, firms.map(f => f.logo), -12]
];
const labels = Object.fromEntries([...roots, ...categories, ...companions].map(r => [r[0], r[1]]));
const finalLines = {
  timeline: 'The road continues',
  projects: 'New projects are still being added',
  mentors: 'Thank you to all my mentors and colleagues',
  firms: 'Get in touch about a project',
  contact: 'Let’s stay in touch'
};
const decks = {
  projects: categories,
  about: companions
};
const origin = d => mobile ? [d[4], d[5]] : [d[2], d[3]];
const anchor = d => '--x:' + d[2] * 100 + '%;--y:' + d[3] * 100 + '%;--mx:' + d[4] * 100 + '%;--my:' + d[5] * 100 + '%';
const sourceOf = key => [...roots, ...categories, ...companions].find(n => n[0] === key);
let branch = 'projects',
  child = 'architecture',
  start = 2,
  end = 0,
  stops = [],
  built = '',
  deckKey = '';

function navigation (destinations, which) {
  return destinations.map((d, i) => '<button data-' + which + '="' + d[0] + '" data-key="' + d[0] + '" class="star-system" style="' + anchor(d) + ';--delay:-' + i * 1.67 + 's" aria-label="' + d[1] + '">' +
    '<span class="float">' + cluster(d[0], d[6], d[7]) + '<span class="orb">' + model(d[0]) + '</span>' +
    '<span class="caption">' + d[1] + '</span></span></button>').join('');
}

function orbitLines () {
  return '<svg class="paths" viewBox="0 0 1200 800" preserveAspectRatio="none" fill="none" aria-hidden="true">' +
    '<g stroke="currentColor" stroke-width=".75"><ellipse cx="600" cy="396" rx="482" ry="263" transform="rotate(-8 600 396)"/>' +
    '<ellipse cx="600" cy="401" rx="497" ry="278" transform="rotate(-8 600 401)" stroke-dasharray="1 9"/>' +
    '<ellipse cx="620" cy="411" rx="734" ry="337" transform="rotate(13 620 411)" opacity=".55"/></g></svg>';
}

function createHome () {
  homeMap.innerHTML = orbitLines() + '<section class="core"><h1>' + escapeHTML(SITE.header.text) + '</h1><p class="profession">' + escapeHTML(SITE.header.title) + '</p></section>' + navigation(roots, 'root');

}

function makeHub () {
  if (deckKey === branch) return;
  deckKey = branch;
  hub.className = 'atlas ' + branch;
  if (branch === 'projects') {
    hub.innerHTML = orbitLines() + '<section class="core"><h2>Projects</h2><p class="profession">' + projects.length + ' projects / ' + categories.length + ' disciplines</p></section>' + navigation(categories, 'sub');
  } else if (branch === 'about') {
    hub.innerHTML = '<section class="core bio">' + eyebrow(SITE.header.text) + '<h2>About me</h2>' +
      '<div class="bio-text">' + SITE.about.body + '</div><div class="links"><button data-tool="experience">Experience ' + icon('plus') + '</button><a id="cv" download="Arash-Ahmadian-CV.pdf">Download CV ' + icon('visit') + '</a></div></section>' + navigation(companions, 'sub');
    $('#cv').href = SITE.cv;
  } else if (branch === 'contact') {
    const positions = [
      [.265, .28, .252, .204],
      [.715, .243, .746, .204],
      [.177, .524, .5, .317],
      [.835, .548, .78, .69],
      [.289, .769, .20, .688],
      [.521, .816, .38, .821],
      [.732, .761, .68, .822],
      [.487, .162, .502, .087]
    ];
    hub.innerHTML = orbitLines() + '<section class="core"><h2>Contact</h2><button data-zoom="2" class="send">' + glyph('pen') + 'Write a message</button></section>' +
      contacts.map(([label, txt, url, g], i) => {
        const pos = positions[i];
        return '<a class="contact-link" aria-label="' + escapeHTML(label + ' ' + (txt === label ? '' : txt)) + '" style="' + anchor([null, null, ...pos]) + ';--delay:-' + i * 1.5 + 's" href="' + escapeHTML(url) + '"' + (i >= 2 ? ' target="_blank" rel="noopener noreferrer"' : '') + '><span class="float">' + glyph(g) + '<span>' + escapeHTML(txt) + '</span></span></a>'
      }).join('');
  } else hub.innerHTML = '';

}
const coverLabel = p => p.gallery.find(f => f[0] === p.cover)?.[1] || p.alt;

function record (item, i) {
  let body = '',
    role = '',
    kind = '',
    name = '',
    alt = '',
    art = '',
    detail = '';
  const year = v => '<span class="year">' + escapeHTML(v) + '</span>';
  if (branch === 'projects') {
    const p = item;
    name = p.title;
    kind = 'work';
    art = p.cover;
    alt = coverLabel(p);
    body = eyebrow(p.disciplines.join(' & ') + ' / ' + p.year) + '<h2>' + escapeHTML(p.caption.title || p.title) + '</h2>';
    detail = '<p>' + escapeHTML(p.caption.subtitle) + '</p><button class="read" data-open="' + i + '">View project ' + icon('visit') + '</button>';
    role = 'data-gallery="' + i + '"';
  } else if (branch === 'timeline') {
    kind = 'event';
    name = item.title;
    art = item.image;
    alt = item.alt;
    body = year(item.year) + '<h2>' + escapeHTML(item.title) + '</h2>';
    detail = item.desc;
  } else if (child === 'mentors') {
    kind = 'mentor';
    name = item.name;
    art = item.image;
    alt = name;
    body = '<h2>' + escapeHTML(name) + '</h2>';
    detail = '<p>' + item.role + '</p><div class="links">' + item.social.map(s => external(s.url, host(s.url))).join('') + '</div>';
  } else {
    kind = 'firm';
    name = item.title;
    art = item.logo;
    alt = name;
    body = '<h2>' + escapeHTML(name) + '</h2>';
    detail = '<div class="links">' + external(item.url, host(item.url) + ' ↗') + '</div>';
    role = 'data-firm="' + i + '"';
  }
  return '<article class="record ' + kind + '" data-i="' + i + '" aria-label="' + escapeHTML(name) + '"><div class="group">' +
    '<button class="figure" ' + role + ' aria-label="' + escapeHTML(name) + '">' + photo(art, alt) + '</button>' + body +
    '<div class="details">' + detail + '</div></div></article>';
}

function letter () {
  return '<article class="record write" data-i="0"><form id="letter">' + eyebrow(SITE.email) + '<h2>Send a message</h2><p>' + escapeHTML(SITE.contact.text) + '</p><label>Subject<input name="subject" id="subject" type="text" autocomplete="off"></label><label>Message<textarea rows="4" name="message" id="message"></textarea></label><div class="links"><a id="send" href="mailto:' + SITE.email + '">Open email app ' + icon('visit') + '</a><a href="' + escapeHTML(SITE.legal) + '" target="_blank" rel="noopener">Privacy policy</a></div></form></article>';
}
const draftText = {
  subject: '',
  message: ''
};

function updateLetter () {
  draftText.subject = $('#subject').value;
  draftText.message = $('#message').value;
  $('#send').href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent(draftText.subject) + '&body=' + encodeURIComponent(draftText.message.replace(/\r?\n/g, '\r\n'));
}

function rebuild () {
  makeHub();
  const key = branch + '|' + child;
  if (built === key) return;
  built = key;
  start = branch === 'timeline' ? 1 : 2;
  stops = branch === 'timeline' ? events : branch === 'projects' ? catProjects(child) : branch === 'about' ? (child === 'firms' ? firms : people) : [null];
  end = start + stops.length;
  journey.innerHTML = branch === 'contact' ? letter() : stops.map(record).join('');
  if (branch === 'contact') {
    $('#subject').value = draftText.subject;
    $('#message').value = draftText.message;
    $('#letter').addEventListener('input', updateLetter);
    $('#letter').addEventListener('submit', e => e.preventDefault());
    updateLetter();
  }
  const phrase = finalLines[branch === 'about' ? child : branch];
  exitMap.innerHTML = '<button data-zoom="' + (end + 1) + '" id="gate" aria-label="' + escapeHTML(phrase + '. Return home') + '">' + portalTorus() + portalText(phrase) + '<span>Home</span></button>';
  for (const a of $$('a[href^="http"]', journey)) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer'
  }
}

function visible (el, on) {
  if (el.hidden === on) el.hidden = !on;
}

function layer (el, x, y, scale, opacity) {
  el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
  el.style.opacity = opacity;
}

function map (el, dist, departure, arrival, interactive) {
  const out = dist >= 0,
    t = clamp(abs(dist));
  visible(el, t < (out ? .91 : .86) && el.childElementCount > 0);
  if (el.hidden) return;
  el.toggleAttribute('inert', !interactive);
  const anchorPos = out ? departure : arrival;
  const gain = out ? 1 / (1 - .827 * t) : 1 / (1 + 4.45 * pow(t, 1.46));
  const movement = out ? smooth(0, 1, t) * gain : 1 - gain;
  const x = (.5 - anchorPos[0]) * W * movement * (out ? 1 : -1);
  const y = (.5 - anchorPos[1]) * H * movement * (out ? 1 : -1);
  const op = out ? 1 - smooth(.22, .91, t) : 1 - smooth(.14, .86, t);
  layer(el, x + px * 4, y + py * 3, gain, op);
  const selector = el === homeMap ? branch : child;
  for (const node of $$('.star-system', el)) {
    const leave = out && node.dataset.key === selector;
    for (const part of $$('.orb,.caption', node)) part.style.opacity = leave ? 1 - smooth(.29, .55, t) : 1;
  }
  const core = $('.core', el);
  if (core) core.style.opacity = out ? 1 - smooth(.01, .58, t) : 1 - smooth(.22, .82, t);
}

function chartName (content) {
  if (place.textContent !== content) {
    place.textContent = content;
    $('#spoken').textContent = content;
  }
}

function projectPath (i, d, kind) {
  // Project the curved chain toward the vanishing point. Each object has its own distance.
  const f = Math.max(0, d),
    past = Math.max(0, -d);
  const side = i % 2 ? -1 : 1;
  const arc = smooth(0, .95, f) * exp(-.41 * Math.max(0, f - 1));
  let x = .357 + .57 * (1 - exp(-1.28 * f)) - .43 * past - .46 * past * past;
  let y = .50 + side * .20 * arc + .13 * past;
  if (mobile) {
    x = .5 - side * .235 * arc - .18 * past;
    y = .585 - .41 * (1 - exp(-1.78 * f)) + .59 * past + .25 * past * past;
  }
  if (kind === 'letter' || kind === 'gate') {
    const mixIn = smooth(.99, .08, kind === 'gate' ? f : abs(d));
    if (kind === 'gate' && branch === 'contact') {
      if (mobile) {
        x = .5;
        y = .171
      } else {
        x = .824;
        y = .36
      }
    }
    x = mix(x, .5, mixIn);
    y = mix(y, .5, mixIn);
  }
  const magnification = 1 / (1 + 1.42 * f + .36 * f * f) / Math.max(.22, 1 - 1.02 * past);
  return {
    x,
    y,
    magnification
  };
}

function drawWorld (z) {
  const from = origin(sourceOf(branch));
  const next = decks[branch] ? origin(sourceOf(child)) : [.5, .5];
  const exit = clamp(z - end);
  const hubIsFront = z >= .55 && z < 1.37 && branch !== 'timeline';
  const fieldAt = branch === 'timeline' ? 1 : 2;
  const emerging = z < fieldAt;
  const portalReady = z >= end - .65;
  const a = branch === 'timeline' ? from : next;
  const focused = emerging ? a : [.5, .5];
  const showingHome = z < .5;
  const near = clamp(Math.round(z - start), 0, stops.length - 1);
  if (z <= 1) map(homeMap, z, from, from, showingHome);
  else if (exit > .04) map(homeMap, exit - 1, [.5, .5], [.5, .5], exit > .73);
  else visible(homeMap, false);
  if (branch !== 'timeline') map(hub, z - 1, next, from, hubIsFront);
  else visible(hub, false);
  if (showingHome || exit > .77) chartName('Overview');
  else if (branch === 'projects' && z >= 1.54) chartName('Projects / ' + labels[child]);
  else if (branch === 'about' && z >= 1.54) chartName('About / ' + labels[child]);
  else if (branch === 'contact' && z >= 1.59 && z < end - .4) chartName('Contact / Message');
  else chartName(labels[branch]);
  const groupScale = emerging ? 1 / (1 + 4.55 * pow(fieldAt - z, 1.46)) : 1;
  const show = emerging ? 1 - smooth(.14, .91, fieldAt - z) : 1;
  const groupX = (focused[0] - .5) * W * (1 - groupScale),
    groupY = (focused[1] - .5) * H * (1 - groupScale);
  layer(journey, groupX, groupY, groupScale, show);
  const centered = Math.max(fieldAt, z);
  const nodes = journey.children;
  const inFocus = z >= fieldAt - .42 && z < end - .48;
  // Limit simultaneous full-resolution covers and blurred layers on phones.
  const horizon = coarse.matches ? 3 : 4.6;
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i],
      d = i + fieldAt - centered;
    const appears = d > -.833 && d < horizon && show > .008;
    if (!appears && el.hidden) continue;
    visible(el, appears);
    if (!appears) {
      el.classList.remove('foreground');
      continue
    }
    const active = i === near && inFocus;
    el.toggleAttribute('inert', !inFocus || d < -.5 || d > 2.5);
    el.classList.toggle('foreground', active);
    if (el.dataset.loaded !== 'yes') {
      loadArt(el, coarse.matches && d > .5 ? 'low' : 'auto');
      el.dataset.loaded = 'yes'
    }
    const {
      x,
      y,
      magnification: s
    } = projectPath(i, d, branch === 'contact' ? 'letter' : 'entry');
    const fade = (1 - smooth(.15, mobile || branch === 'contact' ? .59 : .77, -d)) * clamp(1 - .17 * Math.max(0, d) - .15 * smooth(0, .92, d)) * (1 - smooth(horizon - 1, horizon, d));
    const blur = Math.max(0, d - .34) * (coarse.matches ? 2.5 : 5.25);
    el.style.opacity = fade;
    el.style.transform = 'translate3d(' + ((x - .5) * W + px * 5 * s) + 'px,' + ((y - .5) * H + py * 4 * s) + 'px,0) scale(' + s + ')';
    el.style.filter = blur > 0 ? 'blur(' + Math.min(18, blur) + 'px)' : 'none';
    el.style.zIndex = String(100 - i);
    const more = $('.details', el);
    if (more) {
      more.style.opacity = 1 - smooth(.26, .73, abs(d));
      more.toggleAttribute('inert', !active)
    }
    const fig = $('.figure', el);
    if (fig) {
      fig.title = active ? (branch === 'projects' ? 'Open gallery' : child === 'firms' ? 'Visit website' : 'Continue forward') : 'Focus';
    }
  }
  const q = end - z;
  visible(exitMap, q < 3.1 && show > .15);
  exitMap.toggleAttribute('inert', !portalReady || exit > .53);
  if (!exitMap.hidden) {
    const {
      x,
      y,
      magnification
    } = projectPath(stops.length, q, 'gate');
    const size = q < 0 ? 1 / Math.max(.12, 1 - .94 * exit) : magnification * (branch === 'contact' ? 1 - (mobile ? .48 : .31) * smooth(.18, .93, q) : 1);
    layer(exitMap, (x - .5) * W, (y - .5) * H, size, (1 - smooth(1.05, 3.1, q)) * (1 - smooth(.25, .95, exit)));
    $('#gate').style.setProperty('--tilt', ((z - end) * 223) + 'deg');
    $('#gate span').style.opacity = 1 - smooth(.02, .33, abs(q));
    $('.torus').style.opacity = 1 - smooth(.22, .69, exit);
  }
  guide.style.opacity = (1 - smooth(.01, .21, z)) * .87;
}
