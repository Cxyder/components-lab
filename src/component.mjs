const common = [
  '& { --nu-accent:#ff6037; --nu-light:#f5f4ee; --nu-dark:#141414; --nu-ease:cubic-bezier(.2,.82,.22,1); display:inline-grid; place-items:center; position:relative; max-width:100%; vertical-align:middle; font:600 15px/1.2 system-ui,sans-serif; font-variant-numeric:tabular-nums; isolation:isolate; color:var(--nu-light); }',
  '&, & *, & *::after, & *::before {box-sizing:border-box;}',
  '& button, & input {font:inherit; color:inherit; margin:0; border:0; padding:0; background:none;}',
  '& button {cursor:pointer; touch-action:manipulation; user-select:none; -webkit-tap-highlight-color:transparent;}',
  '& button:disabled {opacity:.48;cursor:default;}',
  '& :focus-visible {outline:2px solid var(--nu-accent); outline-offset:5px;}',
  '& [hidden]{display:none!important;}',
  '& .nu-icon {display:block;flex:none;width:1.2em;height:1.2em;}'
].join('\n');

const motion =
  '@media(prefers-reduced-motion: reduce){ &, & *, & *::before, & *::after {animation-duration: .001ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important;transition-duration: .001ms !important; transition-delay:0s !important; scroll-behavior:auto !important;} }';
const pill = [
  '& .nu-key {position:relative;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;min-width:118px;padding:0 23px;border-radius:99px;background:var(--nu-light);color:var(--nu-dark);letter-spacing:-.02em;white-space:nowrap;isolation:isolate;}',
  '& .nu-key:active {scale:.97;}'
].join('\n');
const outline =
  '& .nu-key{background:var(--nu-dark); color:var(--nu-light);box-shadow:inset 0 0 0 1.2px #848481;}';

// Hover is also available on a touch screen and via keyboard.
function interactive(root) {
  const button = root.querySelector('button');
  let reset;
  function show() {
    clearTimeout(reset);
    root.setAttribute('data-hot', '');
  }
  function hide() {
    clearTimeout(reset);
    root.removeAttribute('data-hot');
  }
  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') show();
  });
  button.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'touch') hide();
  });
  button.addEventListener('pointercancel', hide);
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) show();
  });
  button.addEventListener('blur', hide);
  button.addEventListener('click', () => {
    show();
    reset = setTimeout(hide, 1300);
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
  gesture = 'click',
  theme = 'light',
  kind = 'button'
}) {
  if (!/^[a-z][a-z0-9-]+$/.test(id)) throw new Error('Bad component ID ' + id);
  const scope = '[data-numen="' + id + '"]';
  const base = [common];
  if (kind === 'button' && theme !== 'custom') {
    base.push(pill);
    if (theme === 'line') base.push(outline);
  }
  if (!markup.includes('<svg')) base[0] = common.slice(0, common.lastIndexOf('\n'));
  const styles = [...base, css, motion]
    .join('\n')
    .replaceAll('&', scope)
    .replaceAll('NU_', 'nu-' + id + '-');
  const handlers = [];
  if (gesture === 'hover') handlers.push(interactive);
  if (init) handlers.push(init);
  // Only include the behaviour used by this specimen. Each independent setup
  // has its own scope, including in pages where multiple copies are pasted.
  const body = handlers.map((fn) => '(' + fn.toString() + ')(root);').join('\n');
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
    html: '<div data-numen="' + id + '">' + markup + '</div>',
    css: styles,
    mount
  };
}
export function input(options) {
  return define({ ...options, group: 'Quantità', kind: 'input', theme: 'custom' });
}
