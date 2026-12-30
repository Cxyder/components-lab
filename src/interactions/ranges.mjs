import { study, dial, panel } from './factory.mjs';

// Maintain native range semantics. Some mobile engines end with pointerup
// without emitting change. Both paths go through one commit point.
function commitRange(root) {
  const field = root.querySelector('input');
  let saved = field.valueAsNumber,
    id;
  function commit() {
    if (field.valueAsNumber === saved) return;
    saved = field.valueAsNumber;
    root.dispatchEvent(new CustomEvent('numen:change', { bubbles: true, detail: { value: saved } }));
  }
  field.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    id = e.pointerId;
    root.setAttribute('data-drag', '');
  });
  function finish(e) {
    if (e.pointerId !== id || id == null) return;
    id = null;
    root.removeAttribute('data-drag');
    if (e.type === 'pointerup') commit();
    else {
      field.value = String(saved);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  for (const type of ['pointerup', 'lostpointercapture', 'pointercancel'])
    field.addEventListener(type, finish);
  field.addEventListener('change', () => {
    if (id == null) commit();
  });
}
export const velocity = study({
  id: 'velocity-tilt',
  name: 'Velocity Tilt',
  kind: 'input',
  group: 'Selettori',
  gesture: 'drag',
  tip: 'Sposta il volume lentamente, poi accelera. L’indicatore si inclina in base alla velocità e si raddrizza quando ti fermi.',
  setup: commitRange,
  markup:
    '<div class="nu-rail"><i class="nu-handle"></i><div><span><output>18%</output>Volume</span></div><input type="range" min="0" max="100" step="1" value="18" aria-label="Volume"></div>',
  css: [
    dial,
    '&{padding-top:72px;}',
    '& .nu-rail>div{position:absolute;left:clamp(35px,var(--nu-pos),calc(100% - 35px));bottom:42px;width:70px;margin-left:-35px;pointer-events:none;perspective:150px;}',
    '& span{display:grid;place-items:center;gap:3px;border-radius:14px;background:var(--nu-accent);color:var(--nu-ink);padding:10px 0;box-shadow:0 6px 16px color-mix(in srgb,var(--nu-accent) 15%,transparent),inset 0 1px #fff3;transform-origin:50% calc(100% + 17px);transform:rotate(var(--angle,0deg));transition:transform var(--nu-return) cubic-bezier(.15,1.62,.26,1);font:600 9px/1.2 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;}',
    '&[data-tilting] span{transition:transform 78ms var(--nu-ease);} & output{font:670 19px/1.1 system-ui,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums;}',
    '&[data-drag] i{box-shadow:0 0 0 3px var(--nu-accent),0 0 0 9px color-mix(in srgb,var(--nu-accent) 19%,transparent);}'
  ],
  init: function velocity(root) {
    const field = root.querySelector('input'),
      out = root.querySelector('output');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let last = field.valueAsNumber,
      time = performance.now(),
      angle = 0,
      settle,
      frame;
    function upright() {
      clearTimeout(settle);
      cancelAnimationFrame(frame);
      frame = 0;
      angle = 0;
      root.removeAttribute('data-tilting');
      root.style.removeProperty('--angle');
    }
    function update() {
      const next = field.valueAsNumber;
      root.style.setProperty('--nu-f', next / 100);
      out.value = next + '%';
      field.setAttribute('aria-valuetext', next + ' percent');
      const now = performance.now(),
        dt = Math.max(8, now - time);
      if (reduced.matches) upright();
      else if (next !== last) {
        const tilt = Math.tanh(((next - last) / Math.min(110, dt)) * 4) * Number(root.dataset.tilt);
        angle += (tilt - angle) * (1 - Math.exp(-dt / 24));
        if (!frame)
          frame = requestAnimationFrame(() => {
            frame = 0;
            root.setAttribute('data-tilting', '');
            root.style.setProperty('--angle', angle.toFixed(2) + 'deg');
          });
        clearTimeout(settle);
        settle = setTimeout(upright, 100);
      }
      last = next;
      time = now;
    }
    field.addEventListener('input', update);
    field.addEventListener('pointercancel', upright);
    field.addEventListener('blur', upright);
    update();
  }
});

export const scrubber = study({
  id: 'chapter-scrubber',
  name: 'Chapter Scrubber',
  kind: 'input',
  group: 'Selettori',
  gesture: 'drag',
  tip: 'Scorri la traccia o scegli un capitolo. Vicino a una tacca il cursore si aggancia con un piccolo scatto.',
  setup: commitRange,
  markup:
    '<div class="nu-read"><span>Intro</span><output>0:14</output></div><div class="nu-rail"><i class="nu-handle"></i>' +
    [14, 64, 116, 166]
      .map((n) => '<b aria-hidden="true" style="--at:' + (n / 180).toFixed(5) + '"></b>')
      .join('') +
    '<input type="range" min="0" max="180" value="14" step="1" aria-label="Position in seconds"></div><div class="nu-chapters" role="group" aria-label="Chapters">' +
    ['Intro', 'Hook', 'Demo', 'Outro']
      .map(
        (name, i) =>
          '<button type="button" data-time="' + [14, 64, 116, 166][i] + '">' + name + '</button>'
      )
      .join('') +
    '</div>',
  css: [
    panel,
    dial,
    '&{width:min(270px,100%);padding:15px 14px 6px;}',
    '& .nu-read{display:flex;align-items:center;justify-content:space-between;margin:0 1px 5px;}',
    '& .nu-read span{color:var(--nu-on-dark);border:1px solid #ffffff20;background:#18181a;padding:4px 11px;border-radius:99px;font-size:12px;} & output{font:600 14px/1.2 ui-monospace,monospace;}',
    '& .nu-rail:before,& .nu-rail:after{top:calc(50% - 2px);height:4px;}',
    '& .nu-rail b{position:absolute;left:calc(10px + (100% - 20px)*var(--at));pointer-events:none;top:15px;z-index:1;transform:translateX(-1px);width:2px;height:14px;border-radius:3px;background:#a6a6af;}',
    '& .nu-handle{z-index:2;width:16px;height:16px;} & .nu-handle:after{content:"";position:absolute;inset:-1px;border-radius:50%;border:1px solid var(--nu-on-dark);opacity:0;}',
    '&[data-snap] .nu-handle:after{animation:NU_detent var(--nu-pulse) var(--nu-ease);} @keyframes NU_detent{from{transform:scale(.9);opacity:.94;}to{transform:scale(2.6);opacity:0;}}',
    '& .nu-chapters{display:flex;justify-content:space-between;gap:2px;margin-top:-3px;} & button{font-size:11px;color:#c5c5ce;font-weight:600;min-height:37px;min-width:42px;border-radius:7px;transition:color .19s;}& button[aria-current=true],& button:hover{color:var(--nu-on-dark);}'
  ],
  init: function scrub(root) {
    const field = root.querySelector('input'),
      time = root.querySelector('output'),
      title = root.querySelector('.nu-read span');
    const buttons = Array.from(root.querySelectorAll('button'));
    const starts = buttons.map((b) => Number(b.dataset.time));
    let last;
    function update() {
      let value = field.valueAsNumber;
      const snap = starts.find(
        (t) =>
          Math.abs(value - t) <= (root.hasAttribute('data-drag') ? Number(root.dataset.snaprange) : 0)
      );
      if (snap != null) field.value = String((value = snap));
      const chapter = Math.max(0, starts.filter((t) => t <= value).length - 1);
      root.style.setProperty('--nu-f', value / Number(field.max));
      time.value = Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
      title.textContent = 'Ch. ' + (chapter + 1) + ' · ' + buttons[chapter].textContent;
      buttons.forEach((b, i) => b.setAttribute('aria-current', String(i === chapter)));
      field.setAttribute('aria-valuetext', time.value + ' · ' + title.textContent);
      root.toggleAttribute('data-snap', snap != null);
      if (snap != null && last !== snap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const handle = root.querySelector('i');
        handle.getAnimations().forEach((a) => a.cancel());
        handle.animate([{ scale: 1 }, { scale: 1.32, offset: 0.36 }, { scale: 1 }], {
          duration: 285,
          easing: 'ease-out'
        });
      }
      last = snap;
    }
    last = field.valueAsNumber;
    buttons.forEach((button, index) =>
      button.addEventListener('click', () => {
        field.value = String(starts[index]);
        update();
        field.dispatchEvent(new Event('change', { bubbles: true }));
      })
    );
    field.addEventListener('input', update);
    update();
    root.removeAttribute('data-snap');
  }
});
