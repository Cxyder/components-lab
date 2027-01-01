// These functions are serialized into the standalone examples. They keep all
// mutable state on a single instance, including preview and keyboard focus.
export function navigation(root) {
  const track = root.querySelector('.nu-links');
  const links = Array.from(track.querySelectorAll('a'));
  let current = Math.max(
    0,
    links.findIndex((a) => a.getAttribute('aria-current') === 'page')
  );
  let shown = current;
  let timer,
    finger,
    skimmed = false;

  function point(index, preview = true) {
    clearTimeout(timer);
    track.toggleAttribute('data-preview', preview);
    if (shown === index) return;
    const previous = shown;
    links[shown].removeAttribute('data-lit');
    links[index].setAttribute('data-lit', '');
    shown = index;
    track.style.setProperty('--nu-index', index);
    track.dispatchEvent(new CustomEvent('nu:point', { detail: { index, previous } }));
  }

  function rest() {
    const focused = links.findIndex((link) => link.matches(':focus-visible'));
    point(focused < 0 ? current : focused, focused >= 0);
    track.dispatchEvent(new Event('nu:rest'));
  }

  track.style.setProperty('--nu-count', links.length);
  track.style.setProperty('--nu-index', current);
  links[current].setAttribute('data-lit', '');
  links.forEach((link, index) => {
    link.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'touch') point(index);
    });
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) point(index);
    });
    link.addEventListener('click', (event) => {
      if (skimmed && event.detail) {
        event.preventDefault();
        return;
      }
      if (
        event.defaultPrevented ||
        event.button ||
        event.altKey ||
        event.shiftKey ||
        event.ctrlKey ||
        event.metaKey ||
        link.hasAttribute('download') ||
        (link.target && link.target !== '_self')
      )
        return;
      const href = link.getAttribute('href');
      // Demo fragments with no matching section stay in place. Real links
      // retain their browser behavior unless the host handles the route.
      const detail = { index, href, label: link.getAttribute('aria-label') || link.textContent.trim() };
      const action = new CustomEvent('numen:navigate', { bubbles: true, cancelable: true, detail });
      if (!root.dispatchEvent(action)) {
        event.preventDefault();
        point(current, false);
        track.dispatchEvent(new Event('nu:rest'));
        return;
      }
      if (href?.startsWith('#') && !document.getElementById(href.slice(1))) {
        event.preventDefault();
      }
      links[current].removeAttribute('aria-current');
      current = index;
      link.setAttribute('aria-current', 'page');
      point(index);
      if (
        !link.matches(':focus-visible') &&
        (!link.matches(':hover') || matchMedia('(hover: none)').matches)
      ) {
        timer = setTimeout(() => point(current, false), 1150);
      }
    });
  });
  // Skim the links horizontally to preview them. A tap follows the link.
  // Keep the browser in charge of vertical scrolling and pinch zoom.
  track.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary) return;
      skimmed = false;
      if (e.pointerType === 'touch') finger = { id: e.pointerId, x: e.clientX, y: e.clientY };
    },
    { passive: true }
  );
  track.addEventListener(
    'pointermove',
    (e) => {
      if (!finger || e.pointerId !== finger.id) return;
      if (!skimmed) {
        const dx = Math.abs(e.clientX - finger.x),
          dy = Math.abs(e.clientY - finger.y);
        if (dx < 8 && dy < 8) return;
        if (dy >= dx) {
          finger = null;
          return;
        }
        skimmed = true;
        track.setAttribute('data-skimming', '');
        if (e.isTrusted && e.buttons) track.setPointerCapture(e.pointerId);
        const bounds = track.getBoundingClientRect();
        finger.left = bounds.left;
        finger.width = Math.max(1, bounds.width);
        finger.rtl = getComputedStyle(track).direction === 'rtl';
      }
      const fraction = (e.clientX - finger.left) / finger.width;
      const index = Math.floor((finger.rtl ? 1 - fraction : fraction) * links.length);
      point(Math.max(0, Math.min(links.length - 1, index)));
    },
    { passive: true }
  );
  function finish(e) {
    if (finger && e.pointerId === finger.id) {
      finger = null;
      track.removeAttribute('data-skimming');
      if (skimmed) rest();
    }
  }
  track.addEventListener('pointerup', finish);
  track.addEventListener('pointercancel', finish);
  track.addEventListener('lostpointercapture', (e) => {
    if (e.target === track) finish(e);
  });
  track.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'touch') rest();
  });
  track.addEventListener('pointercancel', (e) => {
    if (e.pointerType !== 'touch') rest();
  });
  track.addEventListener('focusout', (e) => {
    if (!track.contains(e.relatedTarget)) {
      point(current, false);
      track.dispatchEvent(new Event('nu:rest'));
    }
  });
  track.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const i = links.indexOf(e.target);
    if (i === -1) return;
    if (e.key === 'Escape') {
      if (shown !== current || track.hasAttribute('data-preview')) {
        e.preventDefault();
        links[current].focus({ preventScroll: true });
        point(current, false);
        track.dispatchEvent(new Event('nu:rest'));
      }
      return;
    }
    const n = links.length;
    const step = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
    const next = { ArrowRight: (i + n + step) % n, ArrowLeft: (i + n - step) % n, Home: 0, End: n - 1 };
    if (!Object.hasOwn(next, e.key)) return;
    e.preventDefault();
    links[next[e.key]].focus({ preventScroll: true });
    point(next[e.key]);
  });
}

// Sample the stationary rail, never the translated indicator.
export function magnet(root) {
  const track = root.querySelector('.nu-links');
  const links = Array.from(track.querySelectorAll('a'));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0,
    x = 0;
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    track.style.removeProperty('--nu-shift');
  }
  function sample() {
    frame = 0;
    if (!root.isConnected || calm.matches) return reset();
    const focused = track.querySelector('[data-lit]');
    const rect = focused.getBoundingClientRect();
    const delta = Math.max(-0.5, Math.min(0.5, (x - rect.left) / Math.max(1, rect.width) - 0.5));
    const i = links.indexOf(focused);
    const rtl = getComputedStyle(track).direction === 'rtl';
    const side =
      (i === 0 && (rtl ? delta > 0 : delta < 0)) ||
      (i === links.length - 1 && (rtl ? delta < 0 : delta > 0));
    const offset = delta * Number(root.dataset.pull) * (side ? 0.52 : 1);
    track.style.setProperty('--nu-shift', offset.toFixed(2) + '%');
  }
  track.addEventListener(
    'pointermove',
    (e) => {
      if ((e.pointerType === 'touch' && !track.hasAttribute('data-skimming')) || calm.matches) return;
      x = e.clientX;
      if (!frame) frame = requestAnimationFrame(sample);
    },
    { passive: true }
  );
  track.addEventListener('nu:rest', reset);
  track.addEventListener('focusin', reset);
  const ink = track.querySelector('.nu-stroke');
  let stretch;
  track.addEventListener('nu:point', (e) => {
    if (calm.matches) return stretch?.cancel();
    const duration = parseFloat(getComputedStyle(root).getPropertyValue('--nu-follow'));
    const distance = Math.abs(e.detail.index - e.detail.previous);
    const start = stretch?.playState === 'running' ? getComputedStyle(ink).transform : 'scaleX(1)';
    stretch?.cancel();
    stretch = ink.animate(
      [
        { transform: start },
        { transform: 'scaleX(' + (1.45 + Math.min(distance, 3) * 0.18) + ')', offset: 0.27 },
        { transform: 'scaleX(.95)', offset: 0.74 },
        { transform: 'scaleX(1)' }
      ],
      { duration, easing: 'ease-out' }
    );
    const active = stretch;
    const stop = () => active.cancel();
    calm.addEventListener('change', stop, { once: true });
    active.onfinish = active.oncancel = () => calm.removeEventListener('change', stop);
  });
}

// The leading edge follows the pointer inside each link. A chain of small,
// time-based low-pass filters gives the other edge its own path through a turn.
export function liquid(root) {
  const track = root.querySelector('.nu-links');
  const links = Array.from(track.querySelectorAll('a'));
  const layer = track.querySelector('.nu-fluid');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let index = links.findIndex((link) => link.hasAttribute('data-lit'));
  // Fourteen small stages keep the trailing edge about 290 ms behind at
  // default speed, without a long decay after the pointer has stopped.
  const path = Array(15).fill(index);
  let frame = 0,
    last = 0,
    width = 0,
    height = 0,
    rtl = false;
  let inputX = null,
    sample = null,
    moved = 0;

  // Clip a second, high-contrast ink layer together with the fill. The real
  // links stay still, selectable and visible to assistive technology.
  for (const link of links) {
    const text = document.createElement('span');
    text.textContent = link.textContent.trim();
    layer.append(text);
  }
  function draw() {
    if (width < 2 || height < 2) return;
    const unit = width / links.length;
    const lead = path[0],
      tail = path[path.length - 1];
    const center = (0.5 + (lead + tail) / 2) * unit;
    const tension = Number(root.dataset.tension) / 62;
    const spread = Math.min(0.69, Math.abs(lead - tail) * tension);
    // Keep room for narrow phone labels and limit the neck under fast sweeps.
    const rest = Math.max(unit * 0.84, Math.min(68, unit - 2));
    const half = (rest + unit * spread) * 0.5;
    const mid = Math.max(half, Math.min(width - half, rtl ? width - center : center));
    const ry = Math.min(height * 0.46, rest * 0.4) * (1 - 0.04 * spread);
    const rx = Math.min(half * 0.76, ry * (1.05 + spread * 0.44));
    const left = mid - half + rx,
      right = mid + half - rx;
    const top = height * 0.5 - ry,
      bottom = height - top;
    const neck = ry * Math.min(0.62, 0.061 * tension + 0.7 * spread);
    const y = top + neck,
      z = bottom - neck,
      k = (mid - left) * 0.46;
    const d = [
      'M',
      left,
      top,
      'C',
      left + k,
      top,
      mid - k,
      y,
      mid,
      y,
      'S',
      right - k,
      top,
      right,
      top,
      'A',
      rx,
      ry,
      0,
      0,
      1,
      right,
      bottom,
      'C',
      right - k,
      bottom,
      mid + k,
      z,
      mid,
      z,
      'S',
      left + k,
      bottom,
      left,
      bottom,
      'A',
      rx,
      ry,
      0,
      0,
      1,
      left,
      top,
      'Z'
    ];
    layer.style.clipPath = 'path("' + d.join(' ') + '")';
  }
  function settle() {
    cancelAnimationFrame(frame);
    frame = 0;
    sample = inputX = null;
    path.fill(index);
    draw();
  }
  function tick(now) {
    frame = 0;
    if (calm.matches || !root.isConnected || now - last > 350) return settle();
    const scale = 520 / Number(root.dataset.glide);
    const dt = Math.max(0, now - last) * scale;
    last = now;
    if (inputX !== null) {
      const rail = track.getBoundingClientRect();
      const p = (rtl ? rail.right - inputX : inputX - rail.left) / Math.max(1, rail.width);
      sample = Math.max(0, Math.min(links.length - 1, p * links.length - 0.5));
      inputX = null;
    }
    // A stationary pointer lets the two ends reunite over the whole label.
    const t = Math.max(0, Math.min(1, ((now - moved) * scale - 65) / 190));
    if (t === 1) sample = null;
    const target = sample === null ? index : sample + (index - sample) * t * t * (3 - 2 * t);
    // Substeps keep the lag consistent on both slow and high-refresh displays.
    const steps = Math.min(32, Math.max(1, Math.ceil(dt / 5)));
    const step = dt / steps;
    const headRate = 1 - Math.exp(-step / 16);
    const tailRate = 1 - Math.exp(-step / 23);
    for (let i = 0; i < steps; i++) {
      const delta = (target - path[0]) * headRate;
      path[0] += Math.max(-step * 0.014, Math.min(step * 0.014, delta));
      for (let j = 1; j < path.length; j++) path[j] += (path[j - 1] - path[j]) * tailRate;
    }
    if (target === index && path.every((x) => Math.abs(x - index) < 0.0015)) return settle();
    draw();
    frame = requestAnimationFrame(tick);
  }
  function start() {
    if (calm.matches) return settle();
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function snap() {
    sample = inputX = null;
    if (frame || path[0] !== index) start();
  }
  track.addEventListener('nu:point', (e) => {
    index = e.detail.index;
    snap();
  });
  track.addEventListener('nu:rest', snap);
  track.addEventListener('focusin', snap);
  track.addEventListener(
    'pointermove',
    (e) => {
      if (calm.matches || (e.pointerType === 'touch' && !track.hasAttribute('data-skimming'))) return;
      inputX = e.clientX;
      moved = performance.now();
      start();
    },
    { passive: true }
  );
  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    rtl = getComputedStyle(track).direction === 'rtl';
    draw();
  }).observe(track);
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-tension'] });
}

export function dock(root) {
  const track = root.querySelector('.nu-links');
  const links = Array.from(track.querySelectorAll('a'));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const heights = links.map(() => 0);
  const speeds = links.map(() => 0);
  let frame = 0,
    last = 0,
    inputX = null,
    center = -1,
    settle = 310;
  function clear() {
    center = -1;
    inputX = null;
    for (const [i, link] of links.entries()) {
      heights[i] = speeds[i] = 0;
      link.style.removeProperty('--nu-near');
    }
  }
  function step(now) {
    frame = 0;
    if (!root.isConnected || calm.matches) return clear();
    if (inputX !== null) {
      const bounds = track.getBoundingClientRect();
      const rtl = getComputedStyle(track).direction === 'rtl';
      const p = (rtl ? bounds.right - inputX : inputX - bounds.left) / Math.max(1, bounds.width);
      center = Math.max(0, Math.min(links.length - 1, p * links.length - 0.5));
      inputX = null;
    }
    const dt = Math.max(0, now - last);
    last = now;
    let moving = false;
    for (const [i, link] of links.entries()) {
      const distance = center < 0 ? 1 : Math.min(1, Math.abs(i - center) / 1.62);
      const target = 0.5 + 0.5 * Math.cos(Math.PI * distance);
      if (heights[i] === target && speeds[i] === 0) continue;
      // Preserve position and velocity even when the pointer leaves mid-lift.
      const rate = (target > heights[i] ? 9.4 : 6.7) / settle;
      const delta = heights[i] - target;
      const impulse = speeds[i] + rate * delta;
      const decay = Math.exp(-rate * dt);
      heights[i] = target + (delta + impulse * dt) * decay;
      speeds[i] = (speeds[i] - rate * impulse * dt) * decay;
      if (Math.abs(heights[i] - target) < 0.001 && Math.abs(speeds[i]) < 0.00005) {
        heights[i] = target;
        speeds[i] = 0;
      } else moving = true;
      const near = Math.max(0, Math.min(1, heights[i])).toFixed(3);
      if (target === 0 && heights[i] === 0) link.style.removeProperty('--nu-near');
      else if (link.style.getPropertyValue('--nu-near') !== near)
        link.style.setProperty('--nu-near', near);
    }
    if (moving) frame = requestAnimationFrame(step);
  }
  function start() {
    if (calm.matches) return clear();
    if (frame) return;
    settle = parseFloat(getComputedStyle(root).getPropertyValue('--nu-settle')) || 310;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }
  function select() {
    inputX = null;
    center = track.hasAttribute('data-preview')
      ? links.findIndex((a) => a.hasAttribute('data-lit'))
      : -1;
    start();
  }
  track.addEventListener(
    'pointermove',
    (e) => {
      if (calm.matches || (e.pointerType === 'touch' && !track.hasAttribute('data-skimming'))) return;
      inputX = e.clientX;
      start();
    },
    { passive: true }
  );
  track.addEventListener('nu:rest', select);
  track.addEventListener('nu:point', select);
  track.addEventListener('focusin', select);
  new MutationObserver(() => {
    if (inputX === null) select();
  }).observe(track, { attributes: true, attributeFilter: ['data-preview'] });
}
