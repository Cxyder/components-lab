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
      '& .nu-key{min-width:0;width:126px;padding:0;transition:width .34s var(--nu-ease),background-color .3s;}',
      '& span{transition:opacity .15s;}',
      '& i{position:absolute;width:34px;height:34px;opacity:0;border-radius:50%;border:3px solid #0002;border-top-color:var(--nu-accent);}',
      '& .nu-check{position:absolute;scale:0;width:27px;height:27px;stroke-width:2.6;transition:scale .34s cubic-bezier(.15,1.66,.35,1);}',
      '&[data-status] .nu-key{width:48px;}',
      '&[data-status] span{opacity:0;}',
      '&[data-status="busy"] i{opacity:1;animation:NU_turn .7s linear infinite;}',
      '&[data-status="done"] .nu-key{background:var(--nu-accent);}',
      '&[data-status="done"] .nu-check{scale:1;}',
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
      '& .nu-key{width:126px;overflow:hidden;transition:color .25s;}',
      '& .nu-key:before {content:"";position:absolute;inset:0;z-index:-1;background:var(--nu-accent);transform-origin:left;transform:scaleX(var(--progress,0));}',
      '& .nu-key span{min-width:47px;position:relative;}',
      '&[data-busy]:not([data-done]) .nu-key span{border-radius:8px;background:#17171a;color:var(--nu-light);padding:3px 4px;}',
      '& .nu-check,&[data-done] .nu-download{display:none;}',
      '&[data-done] .nu-check{display:block;}',
      '&[data-done] .nu-key{color:var(--nu-dark);}',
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
        function update(time) {
          const value = Math.min(1, Math.max(0, (time - start) / 1560));
          title.textContent = Math.floor(100 * value) + '%';
          root.style.setProperty('--progress', quiet ? Number(value === 1) : value);
          if (value < 1) return requestAnimationFrame(update);
          key.setAttribute('aria-busy', 'false');
          root.setAttribute('data-done', '');
          title.textContent = 'Got it';
          status.textContent = 'Download complete';
          setTimeout(() => {
            root.removeAttribute('data-busy');
            root.removeAttribute('data-done');
            root.style.removeProperty('--progress');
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
      '& .nu-key{width:118px;height:48px;touch-action:manipulation;-webkit-touch-callout:none;transition:transform .4s var(--nu-ease);}',
      '& .nu-key:active{scale:1;}',
      '& .nu-ring{position:absolute;left:-9px;top:-9px;width:136px;height:66px;pointer-events:none;stroke:var(--nu-accent);stroke-width:3;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;opacity:0;transition:opacity .22s,stroke-dashoffset .2s;}',
      '& .nu-check{position:absolute;scale:0;transition:scale .32s cubic-bezier(.14,1.66,.35,1);width:25px;height:25px;}',
      '&[data-hold="active"] .nu-key{transform:scale(.94);}',
      '&[data-hold] .nu-ring{opacity:1;stroke-dashoffset:0;}',
      '&[data-hold="active"] .nu-ring{transition:stroke-dashoffset 1.2s linear,opacity .12s;}',
      '&[data-hold="confirmed"] span{opacity:0;}',
      '&[data-hold="confirmed"] .nu-key{background:var(--nu-accent);}',
      '&[data-hold="confirmed"] .nu-check{scale:1;}',
      '@media(prefers-reduced-motion:reduce){&[data-hold="active"] .nu-ring{stroke-dashoffset:98;}}'
    ].join('\n'),
    init: function hold(root) {
      const key = root.querySelector('button');
      let pending;
      function stop() {
        clearTimeout(pending);
        if (root.dataset.hold === 'active') delete root.dataset.hold;
        window.removeEventListener('blur', stop);
        document.removeEventListener('visibilitychange', stop);
      }
      function start() {
        if (root.dataset.hold) return;
        root.dataset.hold = 'active';
        window.addEventListener('blur', stop);
        document.addEventListener('visibilitychange', stop);
        pending = setTimeout(() => {
          if (!root.isConnected || document.hidden) return stop();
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
        if (!e.isPrimary || e.button !== 0) return;
        if (e.isTrusted) key.setPointerCapture(e.pointerId);
        start();
      });
      key.addEventListener('pointermove', (e) => {
        if (root.dataset.hold !== 'active') return;
        const r = key.getBoundingClientRect();
        if (
          e.clientX < r.left - 6 ||
          e.clientX > r.right + 6 ||
          e.clientY < r.top - 6 ||
          e.clientY > r.bottom + 6
        )
          stop();
      });
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'])
        key.addEventListener(event, stop);
      key.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && root.dataset.hold === 'active') {
          e.preventDefault();
          stop();
        }
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          if (!e.repeat) start();
        }
      });
      key.addEventListener('keyup', (e) => {
        if (e.key === ' ' || e.key === 'Enter') stop();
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
      '& label:focus-within{outline:2px solid var(--nu-accent);outline-offset:5px;}',
      '& label:before{content:"";position:absolute;left:0;top:0;height:100%;border-radius:26px;background:var(--nu-accent);width:calc(52px + 99px * var(--p,0));opacity:clamp(0, var(--p,0)*5,1);}',
      '& i {position:absolute;left:5px;top:5px;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--nu-light);color:var(--nu-dark);transform:translateX(calc(99px * var(--p,0)));}',
      '& span,& b{position:absolute;inset:0;display:grid;place-items:center;}',
      '& span{padding-left:36px;opacity:calc(1 - var(--p,0) * 2.4);}',
      '& b{padding-right:36px;color:var(--nu-dark);opacity:calc(var(--p,0)*2.5 - 1.5);}',
      '& input {position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:grab;touch-action:pan-y;}',
      '& input::-webkit-slider-thumb{-webkit-appearance:none;width:48px;height:48px;}',
      '& input::-moz-range-thumb{width:48px;height:48px;}',
      '& input{appearance:none;}',
      '& .nu-unlock,&[data-open] .nu-lock{display:none;}',
      '&[data-open] .nu-unlock{display:block;}',
      '&:not([data-drag]) :is(i,b,span), &:not([data-drag]) label:before{transition:width .3s var(--nu-ease),transform .3s var(--nu-ease),opacity .24s;}'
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
      range.addEventListener('pointerdown', () => root.setAttribute('data-drag', ''));
      range.addEventListener('input', () => {
        render(root.hasAttribute('data-open') ? 100 : range.valueAsNumber);
      });
      range.addEventListener('change', finish);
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
      '& .nu-check{display:none;color:var(--nu-accent);}',
      '&[data-copied] .nu-key{box-shadow:inset 0 0 0 1px var(--nu-accent);}',
      '&[data-copied] .nu-copy{display:none;}',
      '&[data-copied] .nu-check{display:block;animation:NU_check .47s var(--nu-ease);}',
      '@keyframes NU_check{from{transform:scale(.15) rotate(-35deg);}60%{transform:scale(1.24);}}'
    ].join('\n'),
    init: function copy(root) {
      const key = root.querySelector('button'),
        label = key.querySelector('span');
      let reset;
      key.addEventListener('click', async () => {
        clearTimeout(reset);
        root.removeAttribute('data-copied');
        try {
          await navigator.clipboard.writeText(key.dataset.text);
          root.setAttribute('data-copied', '');
          label.textContent = 'Copied';
        } catch {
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
      '&[data-error] .nu-key{background:var(--nu-accent);animation:NU_shake .43s both;}',
      '@keyframes NU_shake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}'
    ].join('\n'),
    init: function shake(root) {
      const label = root.querySelector('span');
      let reset;
      root.querySelector('button').addEventListener('click', () => {
        clearTimeout(reset);
        root.removeAttribute('data-error');
        void label.offsetWidth;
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
