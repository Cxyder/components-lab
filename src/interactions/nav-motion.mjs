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

// A critically damped spring moves a single continuous contour. Two pairs of
// cubic arcs pinch the middle while the front and back edges catch up.
export function liquid(root) {
  const track = root.querySelector('.nu-links');
  const links = Array.from(track.querySelectorAll('a'));
  const layer = track.querySelector('.nu-fluid');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let target = links.findIndex((link) => link.hasAttribute('data-lit'));
  let position = target,
    speed = 0,
    frame = 0,
    last = 0;
  let width = 0,
    height = 0,
    rtl = false;

  // Clip a second, high-contrast ink layer together with the fill. The real
  // links stay still, selectable and visible to assistive technology.
  for (const link of links) {
    const text = document.createElement('span');
    text.textContent = link.textContent.trim();
    layer.append(text);
  }
  function draw(strain) {
    if (width < 2 || height < 2) return;
    const unit = width / links.length;
    const center = rtl ? width - (position + 0.5) * unit : (position + 0.5) * unit;
    const force = Number(root.dataset.tension) / 100;
    const travel = (rtl ? -1 : 1) * Math.max(-1, Math.min(1, strain * 2.7));
    const spread = Math.abs(travel) * force;
    const radius = Math.min(height / 2 - 2, unit * 0.38);
    const top = height / 2 - radius,
      bottom = height - top;
    const half = unit * 0.49 + unit * 0.31 * spread;
    const mid = Math.max(half, Math.min(width - half, center - unit * 0.08 * travel * force));
    const left = mid - half + radius,
      right = mid + half - radius;
    const throat = radius * force * (0.16 + 0.47 * Math.abs(travel));
    const y = top + throat,
      z = bottom - throat,
      k = (right - left) * 0.195;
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
      radius,
      radius,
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
      radius,
      radius,
      0,
      0,
      1,
      left,
      top,
      'Z'
    ];
    layer.style.clipPath = 'path("' + d.join(' ') + '")';
  }
  function slide(now) {
    frame = 0;
    const rate = 7600 / Number(root.dataset.glide);
    const dt = Math.max(0, (now - last) / 1000);
    last = now;
    const delta = position - target;
    const impulse = speed + rate * delta;
    const decay = Math.exp(-rate * dt);
    position = target + (delta + impulse * dt) * decay;
    speed = (speed - rate * impulse * dt) * decay;
    if (
      calm.matches ||
      !root.isConnected ||
      (Math.abs(target - position) < 0.002 && Math.abs(speed) < 0.05)
    ) {
      position = target;
      speed = 0;
    } else frame = requestAnimationFrame(slide);
    draw(speed / rate);
  }
  track.addEventListener('nu:point', (e) => {
    target = e.detail.index;
    if (!frame) {
      last = performance.now();
      if (calm.matches) slide(last);
      else frame = requestAnimationFrame(slide);
    }
  });
  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    rtl = getComputedStyle(track).direction === 'rtl';
    draw(0);
  }).observe(track);
  new MutationObserver(() => {
    if (!frame) draw(0);
  }).observe(root, { attributes: true, attributeFilter: ['data-tension'] });
}

export function dock(root) {
  const track = root.querySelector('.nu-links');
  const links = Array.from(track.querySelectorAll('a'));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0,
    x;
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const link of links) link.style.removeProperty('--nu-near');
  }
  function draw() {
    frame = 0;
    if (!root.isConnected || calm.matches) return reset();
    const bounds = track.getBoundingClientRect();
    const rtl = getComputedStyle(track).direction === 'rtl';
    const center =
      ((rtl ? bounds.right - x : x - bounds.left) / Math.max(1, bounds.width)) * links.length;
    links.forEach((link, i) => {
      const distance = Math.min(1, Math.abs(i + 0.5 - center) / 1.62);
      const near = (0.5 + 0.5 * Math.cos(Math.PI * distance)).toFixed(3);
      if (link.style.getPropertyValue('--nu-near') !== near) link.style.setProperty('--nu-near', near);
    });
  }
  track.addEventListener(
    'pointermove',
    (e) => {
      if ((e.pointerType === 'touch' && !track.hasAttribute('data-skimming')) || calm.matches) return;
      x = e.clientX;
      if (!frame) frame = requestAnimationFrame(draw);
    },
    { passive: true }
  );
  track.addEventListener('nu:rest', reset);
  track.addEventListener('focusin', reset);
}
