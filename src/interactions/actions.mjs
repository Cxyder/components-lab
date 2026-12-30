import { study, symbol, line, tick, sr } from './factory.mjs';
import { icon } from '../icons.mjs';

export const squash = study({
  id: 'toggle-squash',
  name: 'Toggle Squash',
  kind: 'input',
  group: 'Selettori',
  tip: 'Attiva l’interruttore. Il cursore si allunga durante la corsa e si ricompatta quando raggiunge il bordo.',
  markup:
    '<label><input type="checkbox" role="switch" aria-label="Notifications"><span aria-hidden="true"><i><b></b></i></span></label>',
  css: [
    '& label{display:block;position:relative;cursor:pointer;touch-action:manipulation;}',
    '& input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:inherit;}',
    '& span{position:relative;display:block;width:102px;height:56px;padding:5px;border-radius:33px;pointer-events:none;background:#2c2d31;box-shadow:inset 0 2px 6px #0007,inset 0 0 0 1px #ffffff18;transition:background calc(var(--nu-tempo)*.65),box-shadow var(--nu-tempo);}',
    '& span:before,& span:after{content:"";position:absolute;inset:21px auto 21px 26px;width:2px;background:var(--nu-ink);opacity:0;border-radius:3px;transition:opacity .2s,transform .28s;}',
    '& span:after{inset:22px 21px auto auto;opacity:1;width:12px;height:12px;background:none;border:1.75px solid #bcbcc1;border-radius:50%;}',
    '& i{display:block;width:46px;height:46px;transform:translateX(0);transition:transform var(--nu-tempo) cubic-bezier(.27,.91,.27,1.12);}',
    '& i b{display:block;width:100%;height:100%;border-radius:50%;background:linear-gradient(165deg,#fff,#e3e3df);box-shadow:0 3px 9px #0005,0 1px 3px #0003,inset 0 1px 1px white;}',
    '& input:checked+span{background:var(--nu-accent);box-shadow:inset 0 0 0 1px #ffffff30,inset 0 2px 7px #0002,0 3px 24px color-mix(in srgb,var(--nu-accent) 18%,transparent);}',
    '& input:checked+span i{transform:translateX(46px);} & input:checked+span:before{opacity:1;} & input:checked+span:after{opacity:0;transform:scale(.3);}',
    '& input:focus-visible+span{outline:2px solid var(--nu-on-dark);outline-offset:5px;}',
    '& input:active+span i b{transform:scale(.96);}'
  ],
  init: function squash(root) {
    const field = root.querySelector('input'),
      face = root.querySelector('i b');
    let bounce;
    field.addEventListener('change', () => {
      bounce?.cancel();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const amount = Number(root.dataset.stretch) / 100;
        const duration = parseFloat(getComputedStyle(root).getPropertyValue('--nu-tempo'));
        bounce = face.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(' + (1 + amount) + ',' + (1 - amount * 0.34) + ')', offset: 0.27 },
            {
              transform: 'scale(' + (1 - amount * 0.36) + ',' + (1 + amount * 0.14) + ')',
              offset: 0.59
            },
            { transform: 'scale(' + (1 + amount * 0.12) + ',1)', offset: 0.79 },
            { transform: 'scale(1)' }
          ],
          { duration, easing: 'ease-in-out' }
        );
      }
      root.dispatchEvent(
        new CustomEvent('numen:toggle', { bubbles: true, detail: { value: field.checked } })
      );
    });
  }
});

const bin = icon('bin') + icon('lid');
export const hold = study({
  id: 'hold-delete',
  name: 'Hold to Delete',
  kind: 'button',
  group: 'Azioni',
  gesture: 'hold',
  tip: 'Tieni premuto finché la barra si riempie. Se rilasci in anticipo il livello scende. La cancellazione è simulata.',
  markup:
    '<button type="button"><span>' +
    bin +
    'Hold to delete</span><span aria-hidden="true">' +
    bin +
    'Hold to delete</span>' +
    icon('check') +
    '</button><i aria-hidden="true"></i><b class="nu-sr" role="status"></b>',
  css: [
    sr,
    '& button{position:relative;width:186px;height:51px;overflow:hidden;border-radius:13px;border:1px solid color-mix(in srgb,var(--nu-on-dark) 45%,transparent);background:color-mix(in srgb,var(--nu-accent) 9%,#141416);-webkit-touch-callout:none;transition:transform .26s var(--nu-ease);}',
    '& span{position:absolute;inset:0;display:grid;grid-template-columns:20px auto;gap:8px;align-items:center;justify-content:center;}',
    '& span svg{grid-area:1/1;} & span:nth-child(2){color:var(--nu-ink);background:var(--nu-accent);clip-path:inset(0 100% 0 0);transition:clip-path var(--nu-drain) ease-out;}',
    '& i{display:block;position:absolute;bottom:-13px;width:132px;height:3px;border-radius:8px;background:#ffffff20;} & i:before{content:"";position:absolute;inset:0;border-radius:inherit;background:var(--nu-accent);transform-origin:left;transform:scaleX(0);transition:transform var(--nu-drain) ease-out;}',
    '&[data-hold] span:nth-child(2){clip-path:inset(0);transition:clip-path var(--nu-interval) linear;} &[data-hold] i:before{transform:none;transition:transform var(--nu-interval) linear;}',
    '&[data-hold=active] button{transform:scale(.967);} &[data-hold=active] .nu-lid{transform:rotate(11deg) translateY(-2px);transform-origin:80% 34%;transition:transform .24s;}',
    '& .nu-check{position:absolute;inset:0;margin:auto;scale:0;width:24px;height:24px;transition:scale .34s cubic-bezier(.17,1.46,.24,1);}',
    '&[data-hold=done] span{opacity:0;} &[data-hold=done] .nu-check{scale:1;color:var(--nu-on-dark);}',
    '@media(prefers-reduced-motion:reduce){&[data-hold=active] i:before{transform:scaleX(.5);} &[data-hold=active] span:nth-child(2){clip-path:inset(0 100% 0 0);}}'
  ],
  init: function hold(root) {
    const button = root.querySelector('button'),
      status = root.querySelector('[role=status]');
    let timer, owner, box;
    function stop() {
      clearTimeout(timer);
      owner = null;
      window.removeEventListener('blur', stop);
      window.removeEventListener('keydown', escape, true);
      document.removeEventListener('visibilitychange', stop);
      if (root.dataset.hold === 'active') delete root.dataset.hold;
    }
    function escape(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        stop();
      }
    }
    function begin(id) {
      if (root.dataset.hold || button.disabled) return;
      const duration = Number(root.dataset.dwell);
      owner = id;
      box = button.getBoundingClientRect();
      root.style.setProperty('--nu-interval', duration + 'ms');
      root.dataset.hold = 'active';
      window.addEventListener('blur', stop);
      window.addEventListener('keydown', escape, true);
      document.addEventListener('visibilitychange', stop);
      timer = setTimeout(() => {
        if (!root.isConnected || button.disabled || document.hidden) return stop();
        root.dataset.hold = 'done';
        stop();
        status.textContent = 'Deletion confirmed';
        root.dispatchEvent(new CustomEvent('numen:confirm', { bubbles: true }));
        setTimeout(() => {
          delete root.dataset.hold;
          status.textContent = '';
        }, 1000);
      }, duration);
    }
    button.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || root.dataset.hold) return;
      if (e.isTrusted) button.setPointerCapture(e.pointerId);
      begin(e.pointerId);
    });
    button.addEventListener(
      'pointermove',
      (e) => {
        if (
          e.pointerId === owner &&
          (e.clientX < box.left - 4 ||
            e.clientX > box.right + 4 ||
            e.clientY < box.top - 4 ||
            e.clientY > box.bottom + 4)
        )
          stop();
      },
      { passive: true }
    );
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      button.addEventListener(type, (e) => {
        if (e.pointerId === owner) stop();
      });
    button.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!e.repeat) begin(e.key);
      }
    });
    button.addEventListener('keyup', (e) => {
      if (e.key === owner) stop();
    });
    button.addEventListener('blur', stop);
  }
});

export const magnet = study({
  id: 'magnetic-layers',
  name: 'Magnetic Layers',
  kind: 'button',
  group: 'Movimento',
  gesture: 'move',
  tip: 'Sposta il puntatore lungo il bordo. La scritta segue il gesto un po’ più avanti del pulsante.',
  markup: '<button type="button"><span>Explore ' + icon('arrow') + '</span></button>',
  css: [
    '&{width:218px;height:146px;touch-action:pan-y pinch-zoom;}',
    '&:before{content:"";position:absolute;inset:2px auto;border:1px dashed #454549;aspect-ratio:1;border-radius:50%;transition:transform .32s, border-color .25s;}',
    '& button{display:grid;place-items:center;min-width:139px;height:49px;position:relative;background:linear-gradient(160deg,white,#e9e9e6);border-radius:50px;color:#121212;box-shadow:0 6px 21px #0006;touch-action:pan-y pinch-zoom;}',
    '& span{display:inline-flex;align-items:center;gap:9px;} & .nu-arrow{width:16px;height:16px;}',
    '& button,& span{transition:transform var(--nu-return) cubic-bezier(.19,1.47,.31,1);}',
    '&[data-pull] button,&[data-pull] span{transform:translate(calc(var(--nu-pull)*var(--x)),calc(var(--nu-pull)*var(--y)));transition-duration:.17s;transition-timing-function:var(--nu-ease);}',
    '&[data-pull] span{transform:translate(calc(var(--nu-pull)*var(--x)*.43),calc(var(--nu-pull)*var(--y)*.43));transition-duration:.21s;}',
    '&[data-pull]:before{transform:scale(1.05);border-color:color-mix(in srgb,var(--nu-accent) 56%,transparent);}',
    '& button:active span{scale:.95;}'
  ],
  init: function layers(root, follow) {
    follow(root, root, 'data-pull', (x, y) => {
      root.style.setProperty('--x', Math.tanh(x * 2.7).toFixed(4));
      root.style.setProperty('--y', (0.79 * Math.tanh(y * 2.8)).toFixed(4));
    });
  }
});

export const deploy = study({
  id: 'button-progress',
  name: 'Button to Progress',
  kind: 'button',
  group: 'Conferme',
  tip: 'Avvia una pubblicazione simulata. Il pulsante si assottiglia e diventa una barra. A fine corsa torna un tasto.',
  markup:
    '<button type="button" aria-label="Simulate deployment"><i aria-hidden="true"></i><span>' +
    symbol(line('M12 16V4m-5 5 5-5 5 5M4 15v4h16v-4')) +
    'Deploy</span><strong aria-hidden="true">' +
    icon('check') +
    'Ready</strong></button><div aria-hidden="true">Deploying<b>0%</b></div><small role="status" class="nu-sr"></small>',
  css: [
    sr,
    '&{width:min(232px,100%);height:84px;}',
    '& button{position:absolute;inset:calc(50% - 24px) 0 auto;margin:auto;height:48px;width:144px;transition:width var(--nu-morph) cubic-bezier(.25,.9,.16,1.05);}',
    '& button i{position:absolute;inset:0;overflow:hidden;background:var(--nu-accent);border-radius:14px;box-shadow:inset 0 1px #ffffff38,0 6px 21px color-mix(in srgb,var(--nu-accent) 15%,transparent);transition:inset var(--nu-morph) var(--nu-ease),background .25s,box-shadow .3s;}',
    '& i:before{content:"";position:absolute;inset:0;transform-origin:0 50%;background:linear-gradient(90deg,color-mix(in srgb,var(--nu-accent) 74%,white),var(--nu-accent) 75%,color-mix(in srgb,var(--nu-accent) 54%,white));border-radius:inherit;transform:scaleX(var(--nu-progress,0));}',
    '& span,& strong{position:absolute;inset:0;color:var(--nu-ink);display:flex;align-items:center;justify-content:center;gap:8px;transition:opacity .15s,transform .28s;} & svg{width:18px;height:18px;}',
    '& div{position:absolute;top:3px;left:1px;right:1px;display:flex;justify-content:space-between;font-size:12px;opacity:0;transform:translateY(6px);transition:opacity .19s,transform .34s;pointer-events:none;} & b{color:var(--nu-on-dark);}',
    '& strong,&[data-stage] span{opacity:0;transform:scale(.96) translateY(-4px);}',
    '&[data-stage=running] button{width:100%;cursor:progress;} &[data-stage=running] i{inset:19px 0;background:#363639;box-shadow:inset 0 1px 3px #0005;}',
    '&[data-stage=running] div,&[data-stage=done] strong{opacity:1;transform:none;transition-delay:calc(var(--nu-morph)*.39);}'
  ],
  init: function deploy(root) {
    const button = root.querySelector('button'),
      bar = button.querySelector('i'),
      label = root.querySelector('b'),
      note = root.querySelector('[role=status]');
    function clear() {
      delete root.dataset.stage;
      note.textContent = '';
      button.removeAttribute('aria-busy');
      bar.style.removeProperty('--nu-progress');
      label.textContent = '0%';
    }
    button.addEventListener('click', () => {
      if (root.dataset.stage) return;
      const start =
        performance.now() + parseFloat(getComputedStyle(root).getPropertyValue('--nu-morph')) * 0.67;
      const duration = Number(root.dataset.duration);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      root.dataset.stage = 'running';
      button.setAttribute('aria-busy', 'true');
      note.textContent = 'Deploying';
      let last = -1;
      function frame(now) {
        if (!root.isConnected) return clear();
        const t = Math.max(0, Math.min(1, (now - start) / duration));
        const progress = t * t * (3 - 2 * t);
        const percent = Math.floor(progress * 100);
        if (percent !== last) {
          label.textContent = percent + '%';
          last = percent;
        }
        bar.style.setProperty(
          '--nu-progress',
          reduce ? Math.floor(progress * 5) / 5 : progress.toFixed(4)
        );
        if (t < 1) return requestAnimationFrame(frame);
        setTimeout(() => {
          root.dataset.stage = 'done';
          button.removeAttribute('aria-busy');
          note.textContent = 'Demo complete';
          bar.style.removeProperty('--nu-progress');
          setTimeout(clear, 970);
        }, 145);
      }
      requestAnimationFrame(frame);
    });
  }
});

const heart = 'M32 58C26 53 5 38 5 21C5 6 22 1 32 14C42 1 59 6 59 21C59 38 38 53 32 58Z';
export const liquid = study({
  id: 'liquid-heart',
  name: 'Liquid Heart',
  kind: 'button',
  group: 'Azioni',
  tip: 'Premi il cuore. Il livello sale, oscilla e si ferma. Un altro tocco lo svuota e aggiorna il conteggio.',
  markup:
    '<button type="button" aria-label="Like" aria-pressed="false">' +
    symbol(
      '<defs><clipPath>' +
        line(heart) +
        '</clipPath></defs><g class="nu-cut"><g class="nu-line"><path d="M-64 4q16-10 32 0t32 0t32 0t32 0t32 0t32 0v86h-192Z"/></g></g>' +
        line(heart, 'border') +
        '<ellipse cx="19" cy="17" rx="5.6" ry="3" transform="rotate(-32 19 17)"/>',
      64
    ) +
    '<span aria-hidden="true">Likes <b>248</b></span></button>',
  css: [
    '& button{display:grid;place-items:center;gap:10px;padding:8px;border-radius:20px;}',
    '& button svg{width:82px;height:82px;overflow:visible;transition:transform .39s cubic-bezier(.23,1.62,.26,1);}',
    '& .nu-border{stroke:#88888e;transition:stroke .38s;stroke-width:1.55;} & .nu-line{transform:translateY(65px);transition:transform var(--nu-fill) cubic-bezier(.25,.77,.32,1);}',
    '& .nu-line path{stroke:none;fill:var(--nu-accent);transition:transform calc(var(--nu-fill)*1.25) var(--nu-ease);}',
    '& ellipse{fill:#fff;stroke:none;opacity:.24;} & [aria-pressed=true] .nu-border{stroke:var(--nu-on-dark);}',
    '& [aria-pressed=true] .nu-line{transform:translateY(-13px);} & [aria-pressed=true] .nu-line path{transform:translateX(-64px);}',
    '& [aria-pressed=true] svg{animation:NU_beat calc(var(--nu-fill)*.8) var(--nu-ease);filter:drop-shadow(0 6px 10px color-mix(in srgb,var(--nu-accent) 20%,transparent));}',
    '@keyframes NU_beat{23%{transform:scale(.88);}46%{transform:scale(1.11);}74%{transform:scale(.982);}}',
    '& span{display:inline-flex;align-items:center;gap:7px;letter-spacing:.08em;font-size:10px;text-transform:uppercase;color:#b8b8ba;} & b{color:#f4f3ef;font-size:14px;letter-spacing:0;}',
    '& [aria-pressed=true] b{color:var(--nu-on-dark);}'
  ],
  init: function water(root) {
    const button = root.querySelector('button'),
      count = root.querySelector('b'),
      clip = root.querySelector('clipPath');
    clip.id = 'nu-fill-' + Math.random().toString(36).slice(2);
    root.querySelector('.nu-cut').setAttribute('clip-path', 'url(#' + clip.id + ')');
    const start = Number(count.textContent);
    button.addEventListener('click', () => {
      const active = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(active));
      count.textContent = start + Number(active);
      root.dispatchEvent(
        new CustomEvent('numen:like', {
          bubbles: true,
          detail: { active, count: Number(count.textContent) }
        })
      );
    });
  }
});

export const command = study({
  id: 'copy-check',
  name: 'Copy to Check',
  kind: 'button',
  group: 'Conferme',
  gesture: 'copy',
  tip: 'Copia il comando mostrato. Il tasto ruota sulla spunta, poi ritorna disponibile. Nessun comando viene eseguito.',
  markup:
    '<code>npm run build</code><button type="button" aria-label="Copy command"><span>' +
    icon('copy') +
    'Copy</span><span>' +
    symbol(tick) +
    'Copied</span></button><span class="nu-sr" role="status"></span>',
  css: [
    sr,
    '&{width:min(264px,100%);display:flex;align-items:center;justify-content:space-between;background:linear-gradient(145deg,#272729,#171719);box-shadow:inset 0 0 0 1px #ffffff1f;border-radius:14px;padding:8px 8px 8px 14px;gap:6px;min-width:0;}',
    '& code{font:500 clamp(11px,3.8vw,13px)/1.3 ui-monospace,monospace;white-space:nowrap;user-select:all;} & code:before{content:"$ ";color:var(--nu-on-dark);}',
    '& button{position:relative;display:grid;place-items:center;width:84px;height:42px;border-radius:10px;perspective:220px;}',
    '& button span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:4px;backface-visibility:hidden;border-radius:inherit;background:#39393c;color:#fafaf6;font-size:12px;transition:transform var(--nu-flip) cubic-bezier(.19,.84,.18,1.05);}',
    '& button svg{width:16px;height:16px;} & button span+span{transform:rotateX(-180deg);background:var(--nu-accent);color:var(--nu-ink);}',
    '&[data-copied] button span:first-child{transform:rotateX(180deg);} &[data-copied] button span+span{transform:none;}',
    '&[data-error] [role=status]{width:100%;height:auto;clip-path:none;top:calc(100% + 6px);left:0;text-align:center;color:var(--nu-on-dark);font-size:11px;}'
  ],
  init: function copy(root) {
    const key = root.querySelector('button'),
      label = root.querySelector('[role=status]'),
      code = root.querySelector('code');
    let timer;
    key.addEventListener('click', async () => {
      if (root.inert || key.hasAttribute('aria-busy')) return;
      clearTimeout(timer);
      key.setAttribute('aria-busy', 'true');
      delete root.dataset.error;
      try {
        await navigator.clipboard.writeText(code.textContent);
        root.setAttribute('data-copied', '');
        label.textContent = 'Command copied';
      } catch {
        delete root.dataset.copied;
        root.setAttribute('data-error', '');
        label.textContent = 'Select the command to copy';
      } finally {
        key.removeAttribute('aria-busy');
        timer = setTimeout(() => {
          label.textContent = '';
          delete root.dataset.copied;
          delete root.dataset.error;
        }, 1750);
      }
    });
  }
});
