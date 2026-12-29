// Long-form reading is available without leaving the selected position in the world.
let mode = '',
  panelIndex = 0,
  limit = 1,
  lastStory = 0,
  lastImage = 0,
  storyStride = 0,
  reading = null,
  lastTurn = 0;

function closePanel () {
  panel.close();
  panel.innerHTML = '';
  mode = '';
  reading = null;
  lastSkyZ = -1;
}

function showPanel (tool, p) {
  if (!panel.open) {
    lastStory = lastImage = 0;
    panel.showModal()
  }
  if (cruise || depth !== goal) {
    cruise = null;
    goal = depth
  }
  if (p) reading = p;
  mode = tool;
  panelIndex = mode === 'story' ? lastStory : mode === 'gallery' ? lastImage : 0;
  panel.className = tool;
  redrawPanel();
  $('[data-tool=close]', panel)?.focus({
    preventScroll: true
  });
  if (!reduce.matches) panel.animate([{
    opacity: 0,
    transform: 'scale(.94)'
  }, {
    opacity: 1,
    transform: 'scale(1)'
  }], {
    duration: 270,
    easing: 'ease-out'
  });
}

function panelButton (tool, b) {
  if (tool === 'close') closePanel();
  else if (tool === 'page') pagePanel(+b.dataset.direction);
  else showPanel(tool);
}

function menuMap () {
  const buttons = roots.map(r => {
    const [key, name] = r;
    const deep = decks[key] || [];
    return '<div class="menu-line"><button data-menu="' + key + '">' + model(key) + '<span>' + name + '</span></button><div class="branches">' +
      deep.map(d => '<button data-menu="' + key + '" data-child="' + d[0] + '">' + d[1] + '</button>').join('') + (key === 'about' ? '<button data-tool="experience">Experience</button>' : '') + '</div></div>';
  }).join('');
  const hint = matchMedia('(pointer:coarse)').matches ? 'Tap a destination to focus. Swipe up to zoom in or down to go back.' : 'Point and scroll to zoom. Click a destination to focus. Scroll back to retrace your path.';
  panel.innerHTML = panelHead('Menu') + '<a class="simple-link" href="' + escapeHTML(SITE.simple) + '">Simple mode ' + icon('visit') + '</a><section class="tree">' + buttons + '</section><div class="help">' + hint + '</div>';
}

function redrawPanel () {
  if (mode === 'story') drawStory(reading);
  if (mode === 'gallery') drawGallery(reading);
  if (mode === 'menu') menuMap();

  if (mode === 'experience') panel.innerHTML = panelHead('Experience') + '<section class="prose">' + eyebrow(SITE.services.text) + SITE.services.list.map(item => '<h3>' + item.title + '</h3><p>' + item.desc + '</p>').join('') + '</section>';
}

function scrollPanel (delta) {
  const now = performance.now();
  if (abs(delta) > 5 && now - lastTurn > 300) {
    lastTurn = now;
    pagePanel(Math.sign(delta))
  }
}

function pagePanel (direction) {
  if (mode !== 'story' && mode !== 'gallery') return;
  const next = clamp(panelIndex + direction, 0, limit - 1);
  if (panelIndex === next) return;
  panelIndex = next;
  if (mode === 'story') positionStory();
  else drawImage(reading);
  const piece = $('.plate,.reading', panel);
  if (piece && !reduce.matches) piece.animate([{
    opacity: .06,
    transform: 'scale(' + (direction > 0 ? .83 : 1.16) + ')'
  }, {
    opacity: 1,
    transform: 'scale(1)'
  }], {
    duration: 325,
    easing: 'ease-out'
  });
}

function panelHead (heading, p) {
  return '<div class="panel-top"><h2 id="modalName">' + escapeHTML(heading) + '</h2>' +
    (p ? '<div class="switcher"><button data-tool="story" aria-pressed="' + (mode === 'story') + '">Story</button><button data-tool="gallery" aria-pressed="' + (mode === 'gallery') + '">Gallery <sup>' + p.gallery.length + '</sup></button></div>' : '') +
    '<button class="round close" aria-label="Close" title="Close (Esc)" data-tool="close">' + icon('close') + '</button></div>';
}
const paging = () => '<div class="page-controls"><span class="caps count" aria-live="polite"></span><div class="arrows">' +
  '<button data-tool="page" data-direction="-1" aria-label="Previous page">' + icon('arrow', 'left') + '</button>' +
  '<button data-tool="page" data-direction="1" aria-label="Next page">' + icon('arrow') + '</button></div></div>';

function countPages () {
  const controls = $('.page-controls', panel);
  controls.hidden = limit <= 1;
  $('.count', panel).textContent = pad(panelIndex + 1) + ' / ' + pad(limit);
  $('[data-direction="-1"]', panel).disabled = panelIndex === 0;
  $('[data-direction="1"]', panel).disabled = panelIndex === limit - 1;
}

function drawStory (p) {
  const tags = Object.entries(p.details).map(([k, v]) => '<div><dt>' + escapeHTML(k) + '</dt><dd>' + escapeHTML(v) + '</dd></div>').join('');
  panel.innerHTML = panelHead(p.title, p) + '<div class="story-layout"><button class="story-image" data-tool="gallery" aria-label="Open gallery">' +
    photo(p.cover, coverLabel(p)) + '<span>' + icon('expand') + '</span></button>' +
    '<div class="reading"><article class="columns">' + eyebrow(p.disciplines.join(' & ') + ' / ' + p.year) + '<h3>' + escapeHTML(p.subtitle) + '</h3>' +
    '<dl>' + tags + '</dl>' + p.body + '</article></div></div><div class="panel-bottom"><button class="with-icon" data-tool="gallery">' + icon('grid', 'indexicon') + ' View gallery</button>' + paging() + '</div>';
  loadArt(panel);
  const col = $('.columns', panel);
  $$('a', col).forEach(link => {
    link.target = '_blank';
    link.rel = 'noopener noreferrer'
  });
  storyStride = col.clientWidth + 48;
  limit = Math.max(1, Math.round((col.scrollWidth + 48) / storyStride));
  panelIndex = clamp(panelIndex, 0, limit - 1);
  positionStory();
}

function positionStory () {
  const col = $('.columns', panel);
  col.style.transform = 'translateX(' + (-panelIndex * storyStride) + 'px)';
  const left = panelIndex * storyStride;
  $$('a', col).forEach(a => a.tabIndex = (a.offsetLeft >= left && a.offsetLeft < left + storyStride) ? 0 : -1);
  lastStory = panelIndex;
  countPages();
}

function drawImage (p) {
  const [src, alt, source] = p.gallery[panelIndex];

  $('.plate', panel).innerHTML = '<a href="' + escapeHTML(source) + '" target="_blank" rel="noopener" title="Open full-size image">' + photo(src, alt) + '</a>';
  $('.description', panel).textContent = alt;
  loadArt(panel);
  lastImage = panelIndex;
  countPages();
}

function drawGallery (p) {
  limit = p.gallery.length;
  panelIndex = clamp(panelIndex, 0, limit - 1);
  panel.innerHTML = panelHead(p.title, p) + '<figure class="plate"></figure><div class="panel-bottom"><div class="description"></div>' + paging() + '</div>';
  drawImage(p);
}
