import { define, button } from '../component.mjs';
import { icon } from '../icons.mjs';
const feedback = (options) => define({ group: 'Conferme', ...options });

export default [
  feedback({
    id: 'load-to-check',
    name: 'Load to Check',
    tip: 'Premi per simulare un invio. Il testo lascia spazio all’indicatore e poi al segno di conferma.',
    markup: button('<span>Submit</span><i></i>' + icon('check'), 'aria-label="Submit"'),
    css: [
      '& .nu-key{width:126px;padding:0;background:transparent;}',
      '& .nu-key:before{content:"";z-index:-1;position:absolute;inset:0;background:var(--nu-light);clip-path:inset(0 0 round 24px);transition:clip-path .4s cubic-bezier(.27,.75,.22,1),background-color .24s;}',
      '& span{transition:opacity .16s .09s,transform .33s .08s var(--nu-ease);}',
      '& i{position:absolute;width:34px;height:34px;opacity:0;border-radius:50%;border:3px solid #0002;border-top-color:var(--nu-on-light);border-right-color:var(--nu-on-light);transition:opacity .19s;}',
      '& .nu-check{position:absolute;scale:0;width:27px;height:27px;stroke-width:2.6;transition:scale .34s cubic-bezier(.15,1.66,.35,1);}',
      '&[data-status] .nu-key:before{clip-path:inset(0 39px round 24px);}',
      '&[data-status] span{opacity:0;transform:scale(.76);transition-delay:0s;}',
      '&[data-status="busy"] i{opacity:1;transition-delay:.09s;animation:NU_turn .72s linear infinite;}',
      '&[data-status="done"] .nu-key:before{background:var(--nu-accent);}',
      '&[data-status="done"] .nu-check{color:var(--nu-ink);scale:1;transition-delay:35ms;}',
      '&[data-status="done"] .nu-check path{stroke-dasharray:30;animation:NU_draw .36s .08s var(--nu-ease) backwards;}',
      '@keyframes NU_draw{from{stroke-dashoffset:30;}}',
      '@keyframes NU_turn{to{transform:rotate(1turn);}}'
    ].join('\n'),
    init: function submit(root) {
      const key = root.querySelector('button');
      key.addEventListener('click', () => {
        if (root.dataset.status) return;
        key.setAttribute('aria-busy', 'true');
        root.dataset.status = 'busy';
        setTimeout(() => {
          root.dataset.status = 'done';
          key.setAttribute('aria-busy', 'false');
          key.setAttribute('aria-label', 'Done');
        }, 1120);
        setTimeout(() => {
          delete root.dataset.status;
          key.setAttribute('aria-label', 'Submit');
        }, 2280);
      });
    }
  }),
  feedback({
    id: 'download',
    name: 'Download',
    theme: 'line',
    tip: 'Avvia un download simulato. Il livello e la percentuale seguono lo stesso avanzamento.',
    markup:
      button(icon('download') + icon('check') + '<span>Get</span>', 'aria-label="Simulate download"') +
      '<span class="nu-live" role="status"></span>',
    css: [
      '& .nu-key{width:126px;overflow:hidden;transition:color .25s,scale .2s;}',
      '& .nu-key:before {content:"";position:absolute;inset:0;z-index:-1;background:var(--nu-accent);transform-origin:left;transform:scaleX(var(--progress,0));}',
      '& .nu-key span{min-width:54px;padding:3px 4px;position:relative;border-radius:8px;transition:background .15s;}',
      '&[data-busy]:not([data-done]) .nu-key span{background:#17171a;color:var(--nu-light);}',
      '& .nu-check,&[data-done] .nu-download{display:none;}',
      '&[data-done] .nu-check{display:block;animation:NU_appear .43s cubic-bezier(.22,1.56,.36,1);}',
      '&[data-busy]:not([data-done]) .nu-download{animation:NU_sink .63s ease-in-out alternate infinite; color:var(--nu-light);} &[data-busy][data-filled]:not([data-done]) .nu-download{color:var(--nu-ink);}',
      '@keyframes NU_appear{from{transform:translateY(4px) scale(.5);opacity:0;}}',
      '@keyframes NU_sink{to{transform:translateY(2px);}}',
      '&[data-done] .nu-key{color:var(--nu-ink);}',
      '&:not([data-busy]) .nu-key:before{transition:transform .32s var(--nu-ease);transform-origin:right;}',
      '& .nu-live{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;}'
    ].join('\n'),
    init: function download(root) {
      const key = root.querySelector('button'),
        title = key.querySelector('span');
      const status = root.querySelector('[role=status]');
      key.addEventListener('click', () => {
        if (root.hasAttribute('data-busy')) return;
        root.setAttribute('data-busy', '');
        key.setAttribute('aria-busy', 'true');
        status.textContent = 'Downloading';
        const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const start = performance.now();
        let last = -1;
        function update(time) {
          if (!root.isConnected) return;
          const value = Math.min(1, Math.max(0, (time - start) / 1560));
          const percent = Math.floor(value * 100);
          if (percent >= 26 && last < 26 && !quiet) root.setAttribute('data-filled', '');
          if (percent !== last) title.textContent = (last = percent) + '%';
          if (!quiet || value === 1) key.style.setProperty('--progress', value.toFixed(4));
          if (value < 1) return requestAnimationFrame(update);
          key.setAttribute('aria-busy', 'false');
          root.setAttribute('data-done', '');
          title.textContent = 'Got it';
          status.textContent = 'Download complete';
          setTimeout(() => {
            root.removeAttribute('data-busy');
            root.removeAttribute('data-filled');
            root.removeAttribute('data-done');
            key.style.removeProperty('--progress');
            title.textContent = 'Get';
            status.textContent = '';
          }, 1250);
        }
        requestAnimationFrame(update);
      });
    }
  }),
  feedback({
    id: 'hold-to-confirm',
    name: 'Hold to Confirm',
    gesture: 'hold',
    tip: 'Tieni premuto per 1,2 secondi. Rilascia prima per annullare. Funziona anche con Spazio e Invio.',
    markup: button(
      '<span>Hold</span>' +
        icon('check') +
        '<svg class="nu-ring" viewBox="0 0 136 66" fill="none" aria-hidden="true"><path pathLength="100" d="M68 2H103A31 31 0 0 1 103 64H33A31 31 0 0 1 33 2Z"/></svg>',
      'aria-label="Hold for 1.2 seconds to confirm"'
    ),
    css: [
      '& .nu-key{width:118px;height:48px;touch-action:manipulation;-webkit-touch-callout:none;transition:transform .38s cubic-bezier(.2,1.35,.35,1),background-color .23s;}',
      '& .nu-key:active{scale:1;}',
      '& .nu-ring{position:absolute;left:-9px;top:-9px;width:136px;height:66px;pointer-events:none;stroke:var(--nu-accent);stroke-width:3;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;opacity:0;transition:opacity .18s;}',
      '& .nu-check{position:absolute;scale:0;transition:scale .32s cubic-bezier(.14,1.66,.35,1);width:25px;height:25px;}',
      '&[data-hold="active"] .nu-key{transform:scale(.94);}',
      '&[data-hold] .nu-ring{opacity:1;stroke-dashoffset:0;}',
      '&[data-hold="active"] .nu-ring{animation:NU_progress 1.2s linear both;}',
      '@keyframes NU_progress{from{stroke-dashoffset:100;}to{stroke-dashoffset:0;}}',
      '& span{transition:transform .22s,opacity .14s;}',
      '&[data-hold="active"] span{transform:scale(1.055);}',
      '&[data-hold="confirmed"] span{opacity:0;transform:scale(.77);}',
      '&[data-hold="confirmed"] .nu-key{background:var(--nu-accent);color:var(--nu-ink);}',
      '&[data-hold="confirmed"] .nu-check{scale:1;}',
      '@media(prefers-reduced-motion:reduce){&[data-hold="active"] .nu-ring{animation:none;stroke-dashoffset:98;}}'
    ].join('\n'),
    init: function hold(root) {
      const key = root.querySelector('button');
      let pending, owner;
      function stop() {
        owner = undefined;
        clearTimeout(pending);
        if (root.dataset.hold === 'active') delete root.dataset.hold;
        window.removeEventListener('blur', stop);
        document.removeEventListener('visibilitychange', stop);
      }
      function start(input) {
        if (root.dataset.hold) return;
        owner = input;
        root.dataset.hold = 'active';
        window.addEventListener('blur', stop);
        document.addEventListener('visibilitychange', stop);
        pending = setTimeout(() => {
          if (!root.isConnected || document.hidden || key.disabled) return stop();
          root.dataset.hold = 'confirmed';
          stop();
          key.setAttribute('aria-label', 'Confirmed');
          root.dispatchEvent(new CustomEvent('numen:confirm', { bubbles: true }));
          setTimeout(() => {
            delete root.dataset.hold;
            key.setAttribute('aria-label', 'Hold for 1.2 seconds to confirm');
          }, 1250);
        }, 1200);
      }
      key.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || e.button !== 0 || root.dataset.hold) return;
        if (e.isTrusted) key.setPointerCapture(e.pointerId);
        start(e.pointerId);
      });
      key.addEventListener('pointermove', (e) => {
        if (owner !== e.pointerId || root.dataset.hold !== 'active') return;
        const r = root.getBoundingClientRect();
        if (
          e.clientX < r.left - 6 ||
          e.clientX > r.right + 6 ||
          e.clientY < r.top - 6 ||
          e.clientY > r.bottom + 6
        )
          stop();
      });
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
        key.addEventListener(event, (e) => {
          if (e.pointerId === owner) stop();
        });
      key.addEventListener('blur', stop);
      key.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && root.dataset.hold === 'active') {
          e.preventDefault();
          stop();
        }
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          if (!e.repeat) start(e.key);
        }
      });
      key.addEventListener('keyup', (e) => {
        if (owner === e.key) stop();
      });
    }
  }),
  feedback({
    id: 'slide-to-unlock',
    name: 'Slide to Unlock',
    gesture: 'drag',
    theme: 'custom',
    tip: 'Trascina il lucchetto fino in fondo oppure usa le frecce. Se lo lasci prima, torna al punto di partenza.',
    markup:
      '<label><span>Slide</span><b>Open</b><i>' +
      icon('lock') +
      icon('unlock') +
      '</i><input aria-label="Slide to unlock" type="range" min="0" max="100" step="1" value="0" aria-valuetext="Locked"></label>',
    css: [
      '& label{display:block;width:151px;height:52px;border-radius:99px;background:#1a1a1b;box-shadow:inset 0 0 0 1px #5e5e5f;overflow:hidden;position:relative;}',
      '& label:focus-within{outline:2px solid var(--nu-on-dark);outline-offset:5px;}',
      '& label:before{content:"";position:absolute;left:0;top:0;height:100%;border-radius:26px;background:var(--nu-accent);width:100%;transform:translateX(calc(99px * (var(--p,0) - 1)));opacity:clamp(0, var(--p,0)*5,1);}',
      '& i {position:absolute;left:5px;top:5px;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--nu-light);color:var(--nu-dark);transform:translateX(calc(99px * var(--p,0)));}',
      '& span,& b{position:absolute;inset:0;display:grid;place-items:center;}',
      '& span{padding-left:36px;opacity:calc(1 - var(--p,0) * 2.4);}',
      '& b{padding-right:36px;color:var(--nu-ink);opacity:calc(var(--p,0)*2.5 - 1.5);}',
      '& input {position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:grab;touch-action:pan-y;}',
      '& input::-webkit-slider-thumb{-webkit-appearance:none;width:48px;height:48px;}',
      '& input::-moz-range-thumb{width:48px;height:48px;}',
      '& input{appearance:none;}',
      '& .nu-unlock,&[data-open] .nu-lock{display:none;}',
      '&[data-open] .nu-unlock{display:block;animation:NU_unlatch .41s cubic-bezier(.25,1.45,.32,1);}',
      '@keyframes NU_unlatch{from{transform:scale(.64) rotate(-23deg);}}',
      '&:not([data-drag]) :is(i,b,span), &:not([data-drag]) label:before{transition:transform .37s cubic-bezier(.2,.88,.24,1.055),opacity .22s;}'
    ].join('\n'),
    init: function slider(root) {
      const range = root.querySelector('input');
      function render(n) {
        range.value = n;
        root.style.setProperty('--p', n / 100);
        range.setAttribute('aria-valuetext', n === 100 ? 'Open' : n ? n + '%' : 'Locked');
      }
      function finish() {
        root.removeAttribute('data-drag');
        if (root.hasAttribute('data-open')) return;
        if (range.valueAsNumber < 93) return render(0);
        render(100);
        root.setAttribute('data-open', '');
        root.dispatchEvent(new CustomEvent('numen:unlock', { bubbles: true }));
        setTimeout(() => {
          root.removeAttribute('data-open');
          render(0);
        }, 1600);
      }
      range.addEventListener('pointerdown', (e) => {
        if (e.isPrimary && e.button === 0 && !root.hasAttribute('data-open'))
          root.setAttribute('data-drag', '');
      });
      range.addEventListener('input', () => {
        render(root.hasAttribute('data-open') ? 100 : range.valueAsNumber);
      });
      range.addEventListener('change', finish);
      // A click at zero may leave the value unchanged, so no change event fires.
      range.addEventListener('pointerup', () => {
        if (root.hasAttribute('data-drag')) finish();
      });
      range.addEventListener('pointercancel', () => {
        root.removeAttribute('data-drag');
        if (!root.hasAttribute('data-open')) render(0);
      });
      range.addEventListener('keydown', (e) => {
        if (['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'Enter', ' '].includes(e.key)) {
          e.preventDefault();
          if (root.hasAttribute('data-open')) return;
          const next = ['Enter', ' '].includes(e.key)
            ? 100
            : range.valueAsNumber + (['ArrowLeft', 'ArrowDown'].includes(e.key) ? -25 : 25);
          render(Math.min(100, Math.max(0, next)));
          if (next >= 100) finish();
        }
      });
      range.addEventListener('blur', finish);
    }
  }),
  feedback({
    id: 'copied',
    name: 'Copied',
    theme: 'line',
    gesture: 'copy',
    tip: 'Copia il testo «Numen UI». Il segno di conferma appare soltanto se la copia riesce.',
    markup: button(
      icon('copy') + icon('check') + '<span aria-live="polite">Copy</span>',
      'data-text="Numen UI"'
    ),
    css: [
      '& .nu-key{width:136px;transition:box-shadow .3s;}',
      '& .nu-check{display:none;color:var(--nu-on-dark);}',
      '&[data-copied] .nu-key{box-shadow:inset 0 0 0 1px var(--nu-accent);}',
      '&[data-copied] .nu-copy{display:none;}',
      '&[data-copied] .nu-check{display:block;animation:NU_check .47s var(--nu-ease);} &[data-copied] .nu-check path{stroke-dasharray:30;animation:NU_pen .34s var(--nu-ease);} @keyframes NU_pen{from{stroke-dashoffset:30;}}',
      '@keyframes NU_check{from{transform:scale(.15) rotate(-35deg);}60%{transform:scale(1.24);}}'
    ].join('\n'),
    init: function copy(root) {
      const key = root.querySelector('button'),
        label = key.querySelector('span');
      let reset,
        sequence = 0;
      key.addEventListener('click', async () => {
        const current = ++sequence;
        clearTimeout(reset);
        root.removeAttribute('data-copied');
        try {
          await navigator.clipboard.writeText(key.dataset.text);
          if (current !== sequence) return;
          root.setAttribute('data-copied', '');
          label.textContent = 'Copied';
        } catch {
          if (current !== sequence) return;
          label.textContent = 'Retry';
        }
        reset = setTimeout(() => {
          root.removeAttribute('data-copied');
          label.textContent = 'Copy';
        }, 1800);
      });
    }
  }),
  feedback({
    id: 'error-shake',
    name: 'Error Shake',
    tip: 'Premi per simulare un errore e osserva il breve movimento laterale.',
    markup: button('<span aria-live="polite">Log in</span>'),
    css: [
      '& .nu-key{transition:background .22s;}',
      '&[data-error] .nu-key{background:var(--nu-accent);color:var(--nu-ink);}'
    ].join('\n'),
    init: function shake(root) {
      const label = root.querySelector('span');
      const key = root.querySelector('button');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      let reset, shake;
      key.addEventListener('click', () => {
        clearTimeout(reset);
        shake?.cancel();
        if (!reduced.matches) {
          shake = key.animate(
            [0, -1, 0.86, -0.64, 0.42, -0.22, 0.09, 0].map((x) => ({
              transform: 'translateX(calc(var(--nu-shake) * ' + x + '))',
              easing: 'cubic-bezier(.38,0,.49,1)'
            })),
            { duration: 435 }
          );
        }
        label.textContent = 'Nope';
        root.setAttribute('data-error', '');
        reset = setTimeout(() => {
          root.removeAttribute('data-error');
          label.textContent = 'Log in';
        }, 1370);
      });
    }
  })
];
