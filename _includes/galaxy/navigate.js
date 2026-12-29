let depth = 0,
  goal = 0,
  cruise = null,
  picking = null,
  drag = null,
  ignoreClick = false,
  needsDraw = true;
let pointer = [.5, .5],
  timeLast = 0,
  starsLast = 0,
  lastSkyZ = -1;
const cameraCenter = [.5, .5];

function choose (key, sub) {
  if (!labels[key]) return;
  branch = key;
  child = sub || (branch === 'about' ? 'mentors' : branch === 'projects' ? 'architecture' : '');
  rebuild();
  needsDraw = true;
}

function home () {
  if (panel.open) closePanel();
  goal = depth = 0;
  cruise = null;
  hover(null);
  drawWorld(0);
  needsDraw = true;
}

function hover (key) {
  if (key === picking) return;
  picking = key;
  for (const button of $$('.star-system')) button.classList.toggle('aimed', button.dataset.key === key);
}

function optionsAt (z) {
  if (z <= .11) return roots;
  if (z >= .72 && z <= 1.16) return decks[branch] || [];
  return [];
}

function nearest (options, point) {
  let dist = Infinity,
    key = '';
  for (const d of options) {
    const xy = origin(d);
    const v = Math.hypot((point[0] - xy[0]) * W, (point[1] - xy[1]) * H);
    if (v < dist) {
      dist = v;
      key = d[0]
    }
  }
  if (Math.hypot(point[0] - .5, point[1] - .5) < .088) return options[0]?.[0];
  return key;
}

function aimAt (pos) {
  const opts = optionsAt(depth);
  if (opts.length && goal <= 1.17) {
    hover(nearest(opts, pos))
  } else hover(null);
}

function toward (z) {
  const to = clamp(z, 0, end + 1);
  if (reduce.matches) {
    goal = depth = to;
    cruise = null;
    needsDraw = true;
    if (to >= end + 1) home();
    return
  }
  if (cruise?.to === to) return;
  const distance = abs(to - depth);
  cruise = {
    begin: performance.now(),
    from: depth,
    to,
    ms: coarse.matches ? clamp(240 + distance * 100, 240, 460) : clamp(670 + distance * 305, 470, 1580)
  };
  goal = to;
}

function enter (key, sub, fromMenu = false) {
  if (panel.open) closePanel();
  if ((fromMenu && branch !== key) || depth > end + .65) depth = 0;
  if (fromMenu && depth > 1.5) depth = 0;
  choose(key, sub);
  if (coarse.matches && key === 'projects' && sub) loadArt(journey.firstElementChild, 'high');
  hover(null);
  toward(sub ? 2 : 1);
}

function moveBy (amount, at = pointer) {
  if (!amount || !Number.isFinite(amount)) return;
  // No detents. Every wheel delta, finger movement or key repeat contributes its full fraction.
  if (cruise) {
    goal = depth;
    cruise = null
  }
  if (amount > 0) {
    if (goal < .09 && depth < .13) {
      const root = nearest(roots, at);
      if (goal < .002 || at !== pointer || depth === 0) choose(root);
    }
    if (decks[branch] && goal <= 1.16 && goal + amount >= 1) {
      const next = nearest(decks[branch], at);
      if (next !== child) choose(branch, next);
    }
  }
  goal = clamp(goal + amount, 0, end + 1);
  if (reduce.matches) depth = goal;
  if (goal === 0 && reduce.matches) home();
  needsDraw = true;
}

function step (t) {
  const dt = clamp(t - timeLast, 0, 66);
  timeLast = t;
  if (document.hidden) {
    requestAnimationFrame(step);
    return
  }
  const old = depth;
  if (cruise) {
    const u = clamp((t - cruise.begin) / cruise.ms);
    const progress = coarse.matches ? u * (2 - u) : smooth(0, 1, u);
    depth = mix(cruise.from, cruise.to, progress);
    if (u === 1) cruise = null;
  } else if (depth !== goal) {
    const k = 1 - exp(-dt / (drag ? 22 : 47));
    depth = abs(depth - goal) < .00015 ? goal : mix(depth, goal, k);
  }
  if (depth >= end + 1 - .000001 && goal === end + 1) home();
  const drifting = !reduce.matches && !panel.open && (abs(mx - px) + abs(my - py)) > .001;
  if (drifting) {
    px = mix(px, mx, 1 - exp(-dt / 132));
    py = mix(py, my, 1 - exp(-dt / 132))
  }
  if (needsDraw || old !== depth || drifting) {
    drawWorld(depth);
    needsDraw = false;
    if (depth > .16 && abs(depth - 1) > .25 && picking) hover(null);
  }
  const twinkle = !coarse.matches && !reduce.matches && t - starsLast > 66;
  if (!panel.open && (lastSkyZ !== depth || drifting || twinkle)) {
    const anchor = depth <= 1 ? origin(sourceOf(branch)) : decks[branch] ? origin(sourceOf(child)) : [.5, .5];
    const strength = depth <= 2 ? Math.sin(PI * clamp(depth <= 1 ? depth : depth - 1)) * .83 : 0;
    const middle = pow(sin(Math.PI * clamp(depth - end)), 2);
    cameraCenter[0] = mix(.5, anchor[0], strength);
    cameraCenter[1] = mix(.5, anchor[1], strength);
    const z = depth + (Math.ceil((end + 1) * .29) / .29 - (end + 1)) * smooth(end, end + 1, depth);
    starfield(z, cameraCenter, t, Math.min(1, abs(depth - old) * 10 + middle));
    // Draw one final frame without streaks before the mobile sky goes idle.
    lastSkyZ = old !== depth ? -1 : depth;
    starsLast = t;
  }
  requestAnimationFrame(step);
}

function resize () {
  resizeSpace();
  needsDraw = true;
  lastSkyZ = -1;
  $('#guide span').textContent = coarse.matches ? 'Tap a section or swipe down to zoom in' : 'Point and scroll to zoom';
  if (panel.open) redrawPanel();
}
const pos = e => [e.clientX / W, e.clientY / H];

function onWheel (e) {
  if (e.target.closest('textarea') && e.target.scrollHeight > e.target.clientHeight) return;
  if (e.ctrlKey && !e.deltaY || e.metaKey) return;
  if (e.target.closest('.prose')) return;
  e.preventDefault();
  const dy = (abs(e.deltaY) > abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? H * .65 : 1);
  if (panel.open) {
    scrollPanel(dy);
    return
  }
  pointer = pos(e);
  const scale = e.ctrlKey ? 1 / 115 : 1 / 705;
  moveBy(dy * scale, pointer);
}

function clearDrag () {
  drag?.button?.classList.remove('pressed');
  drag = null;
}

function pointerDown (e) {
  if (!e.isPrimary || e.button !== 0) return;
  clearDrag();
  ignoreClick = false;
  if (panel.open || e.target.closest('input,textarea,header,a')) return;
  const touch = e.pointerType === 'touch';
  drag = {
    start: e.clientY,
    last: e.clientY,
    at: pos(e),
    id: e.pointerId,
    started: false,
    slop: touch ? 12 : 4,
    zoomPerPixel: (touch ? 1 : -1) / clamp(H * .64, 270, 760),
    button: touch ? e.target.closest('.star-system') : null
  };
  drag.button?.classList.add('pressed');
}

function pointerMove (e) {
  if (panel.open) return;
  pointer = pos(e);
  if (drag && drag.id === e.pointerId) {
    if (!drag.started && abs(e.clientY - drag.start) > drag.slop) {
      drag.started = true;
      drag.button?.classList.remove('pressed');
    }
    if (drag.started) {
      ignoreClick = true;
      moveBy((e.clientY - drag.last) * drag.zoomPerPixel, drag.at);
      drag.last = e.clientY;
    }
  } else if (e.pointerType !== 'touch' && !coarse.matches) {
    mx = (pointer[0] - .5) * 2;
    my = (pointer[1] - .5) * 2;
    aimAt(pointer);
  }
}

function pointerUp (e) {
  if (drag?.id !== e.pointerId) return;
  const { button, started, at, start, slop } = drag;
  clearDrag();
  if (!button || started || panel.open || e.type !== 'pointerup') return;
  // Use the pressed button even if its floating label moved under the finger.
  ignoreClick = true;
  if (abs(e.clientX - at[0] * W) <= slop && abs(e.clientY - start) <= slop) {
    activateButton(button);
  }
}

function clickAction (e) {
  // Swipes and handled taps can still produce a delayed native click.
  // Keep keyboard and assistive activation (a click count of zero) working.
  if (ignoreClick && e.detail) {
    ignoreClick = false;
    e.preventDefault();
    return
  }
  const b = e.target.closest('button');
  if (b) activateButton(b);
}

function activateButton (b) {
  const d = b.dataset;
  if (d.home !== undefined) {
    home();
    return
  }
  if (d.menu) {
    enter(d.menu, d.child, true);
    return
  }
  if (d.root) {
    enter(d.root);
    return
  }
  if (d.sub) {
    enter(branch, d.sub);
    return
  }
  if (d.zoom) {
    toward(+d.zoom);
    return
  }
  if (d.open) {
    showPanel('story', stops[+d.open]);
    return
  }
  if (b.classList.contains('figure')) {
    const i = +b.closest('.record').dataset.i;
    if (abs(depth - (i + start)) > .29) {
      toward(i + start);
      return
    }
    if (d.gallery !== undefined) {
      showPanel('gallery', stops[i]);
      return
    }
    if (d.firm !== undefined) {
      window.open(firms[i].url, '_blank', 'noopener,noreferrer');
      return
    }
    toward(i + start + 1);
    return;
  }
  if (d.tool) panelButton(d.tool, b);
}

function keystroke (e) {
  if (e.key === 'Escape') {
    e.preventDefault();
    if (panel.open) closePanel();
    else home();
    return;
  }
  if (e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,textarea')) return;
  if (e.key === 'Home' && !panel.open) {
    e.preventDefault();
    home();
    return
  }
  if (e.key.toLowerCase() === 'm' && !panel.open) {
    showPanel('menu');
    return
  }
  if (e.key === ' ' && e.target.matches('button,a')) return;
  const inc = ['ArrowRight', 'ArrowDown', 'PageDown', '+', '=', ' '].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp', 'PageUp', '-'].includes(e.key) ? -1 : 0;
  if (!inc) return;
  e.preventDefault();
  if (panel.open) {
    if (!e.repeat) pagePanel(inc);
    return
  }
  const focus = document.activeElement.closest('.star-system');
  let at = focus ? origin(sourceOf(focus.dataset.key)) : pointer;
  if (e.key === ' ' || e.key.startsWith('Page')) {
    if (inc > 0 && goal < .09) choose(nearest(roots, at));
    if (inc > 0 && abs(goal - 1) < .09 && decks[branch]) choose(branch, nearest(decks[branch], at));
    toward(inc > 0 ? Math.floor(goal + .005) + 1 : Math.ceil(goal - .005) - 1);
  } else moveBy(inc * (e.shiftKey ? .05 : .15), at);
}

function boot () {
  resizeSpace();
  createHome();
  choose('projects');
  resize();
  drawWorld(0);
  addEventListener('resize', resize);
  addEventListener('wheel', onWheel, {
    passive: false
  });
  addEventListener('pointerdown', pointerDown);
  addEventListener('pointermove', pointerMove);
  addEventListener('pointerup', pointerUp);
  addEventListener('pointercancel', pointerUp);
  addEventListener('blur', () => {
    clearDrag();
    ignoreClick = false
  });
  document.addEventListener('click', clickAction);
  document.addEventListener('keydown', keystroke);
  document.addEventListener('focusin', e => {
    if (e.target.dataset.key) hover(e.target.dataset.key)
  });
  panel.addEventListener('cancel', e => {
    e.preventDefault();
    closePanel()
  });
  let panelTouch;
  panel.addEventListener('touchstart', e => {
    panelTouch = e.touches[0]
  }, {
    passive: true
  });
  panel.addEventListener('touchend', e => {
    if (!panelTouch) return;
    const t = e.changedTouches[0],
      x = panelTouch.clientX - t.clientX,
      y = panelTouch.clientY - t.clientY,
      d = abs(x) > abs(y) ? x : y;
    if (abs(d) > 38) pagePanel(Math.sign(d));
    panelTouch = null
  }, {
    passive: true
  });
  requestAnimationFrame(step);
}
