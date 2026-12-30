import { defaults } from './tuning.mjs';
import { paletteFor } from './palette.mjs';

const common = [
  '& { --nu-light:#f5f4ee; --nu-dark:#141414; --nu-ease:cubic-bezier(.2,.82,.22,1); display:inline-grid; place-items:center; position:relative; max-width:100%; vertical-align:middle; font:600 15px/1.2 system-ui,sans-serif; font-variant-numeric:tabular-nums; isolation:isolate; color:var(--nu-light); }',
  '&, & *, & *::after, & *::before {box-sizing:border-box;}',
  '& button, & input {font:inherit; color:inherit; margin:0; border:0; padding:0; background:none;}',
  '& button {cursor:pointer; touch-action:manipulation; user-select:none; -webkit-user-select:none; -webkit-tap-highlight-color:transparent; transition:scale .21s cubic-bezier(.22,.86,.27,1.15);}',
  '& :where(button:active:not(:disabled)) {transition-duration:.09s;}',
  '& button:disabled {opacity:.48;cursor:default;}',
  '& :focus-visible {outline:2px solid var(--nu-on-dark); outline-offset:5px;}',
  '& [hidden]{display:none!important;}',
  '& .nu-icon {display:block;flex:none;width:1.2em;height:1.2em;}'
].join('\n');

const motion =
  '@media(prefers-reduced-motion: reduce){ &, & *, & *::before, & *::after {animation-duration: .001ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important;transition-duration: .001ms !important; transition-delay:0s !important; scroll-behavior:auto !important;} }';
const pill = [
  '& .nu-key {position:relative;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;min-width:118px;padding:0 23px;border-radius:99px;background:var(--nu-light);color:var(--nu-dark);letter-spacing:-.02em;white-space:nowrap;isolation:isolate;}',
  '& .nu-key:active {scale:.973;}'
].join('\n');
const outline =
  '& .nu-key{background:var(--nu-dark); color:var(--nu-light);box-shadow:inset 0 0 0 1.2px #848481;}';

// Hover is also available on a touch screen and via keyboard.
function interactive(root) {
  const button = root.querySelector('button');
  let reset,
    inside = false;
  function show() {
    clearTimeout(reset);
    root.setAttribute('data-hot', '');
  }
  function hide() {
    clearTimeout(reset);
    root.removeAttribute('data-hot');
  }
  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') {
      inside = true;
      show();
    }
  });
  button.addEventListener('pointerleave', (event) => {
    inside = false;
    if (event.pointerType !== 'touch' && !button.matches(':focus-visible')) hide();
  });
  button.addEventListener('pointercancel', () => {
    inside = false;
    hide();
  });
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) show();
  });
  button.addEventListener('blur', () => {
    if (!inside) hide();
  });
  button.addEventListener('click', () => {
    show();
    if (!inside && !button.matches(':focus-visible')) reset = setTimeout(hide, 1300);
  });
}

// Queue the latest coordinate only. Reading the stationary hit box once per
// frame avoids feedback from the translated button or its shadows.
function followPointer(root, surface, active, draw) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0,
    release,
    px,
    py;
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    clearTimeout(release);
    root.removeAttribute(active);
  }
  function apply() {
    frame = 0;
    if (!root.isConnected) return reset();
    const box = surface.getBoundingClientRect();
    const relative = (v, start, size) =>
      Math.max(-0.5, Math.min(0.5, (v - start) / Math.max(size, 1) - 0.5));
    draw(relative(px, box.left, box.width), relative(py, box.top, box.height));
    if (!root.hasAttribute(active)) root.setAttribute(active, '');
  }
  function sample(event) {
    if (reduced.matches) return reset();
    if (event.isPrimary === false) return;
    clearTimeout(release);
    px = event.clientX;
    py = event.clientY;
    if (!frame) frame = requestAnimationFrame(apply);
  }
  surface.addEventListener('pointerdown', sample, { passive: true });
  surface.addEventListener('pointermove', sample, { passive: true });
  surface.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'touch') reset();
  });
  surface.addEventListener('pointercancel', reset);
  surface.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') {
      clearTimeout(release);
      release = setTimeout(reset, 360);
    }
  });
  root.querySelector('button').addEventListener('click', (e) => {
    if (e.detail || reduced.matches) return;
    reset();
    draw(0.29, -0.25);
    root.setAttribute(active, '');
    release = setTimeout(reset, 430);
  });
}

export function button(text, attrs = '') {
  return '<button class="nu-key" type="button" ' + attrs + '>' + text + '</button>';
}

export function define({
  id,
  name,
  tip,
  group,
  markup,
  css,
  init,
  setup,
  gesture = 'click',
  theme = 'light',
  kind = 'button'
}) {
  if (!/^[a-z][a-z0-9-]+$/.test(id)) throw new Error('Bad component ID ' + id);
  const scope = '[data-numen="' + id + '"]';
  const { parameters, attributes, declarations } = defaults(id);
  const base = [common];
  if (kind === 'button' && theme !== 'custom') {
    base.push(pill);
    if (theme === 'line') base.push(outline);
  }
  if (!markup.includes('<svg')) base[0] = common.slice(0, common.lastIndexOf('\n'));
  const accent = '#ff6037';
  const used = base.join('') + css + (init?.toString() || '');
  const palette = Object.entries(paletteFor(accent)).filter(
    ([key]) => key === '--nu-accent' || used.includes('var(' + key + ')')
  );
  base.unshift('&{' + declarations + palette.map(([k, v]) => k + ':' + v + ';').join('') + '}');
  const styles = [...base, css, motion]
    .join('\n')
    .replaceAll('&', scope)
    .replaceAll('NU_', 'nu-' + id + '-');
  const handlers = [];
  if (setup) handlers.push(setup);
  if (gesture === 'hover') handlers.push(interactive);
  if (init) handlers.push(init);
  // Only include the behaviour used by this specimen. Each independent setup
  // has its own scope, including in pages where multiple copies are pasted.
  // Only pointer-driven specimens carry the sampler.
  const body =
    gesture === 'move'
      ? followPointer.toString() + '\n(' + init.toString() + ')(root, followPointer);'
      : handlers.map((fn) => '(' + fn.toString() + ')(root);').join('\n');
  const mount =
    'function attach(root){if(root.hasAttribute("data-nu-ready"))return; root.setAttribute("data-nu-ready","");\n' +
    body +
    '\n}';
  return {
    id,
    name,
    tip,
    kind,
    group,
    gesture,
    scope,
    accent,
    ...(parameters.length ? { parameters } : {}),
    html: '<div data-numen="' + id + '"' + attributes + '>' + markup + '</div>',
    css: styles,
    mount
  };
}
export function input(options) {
  return define({ ...options, group: 'Quantità', kind: 'input', theme: 'custom' });
}
