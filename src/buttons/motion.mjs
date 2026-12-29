import { define, button } from '../component.mjs';

const motion = (options) => define({ group: 'Movimento', ...options });

export default [
  motion({
    id: 'press-down',
    name: 'Press Down',
    tip: 'Premi e rilascia. Il pulsante affonda fino alla base, poi torna in posizione.',
    markup: button('Press'),
    css: [
      '& {padding-bottom:7px;}',
      '& .nu-key {background:linear-gradient(180deg,#fff,var(--nu-light));box-shadow:0 7px 0 var(--nu-accent),0 10px 20px #0005;transition:transform .28s cubic-bezier(.15,1.52,.46,1),box-shadow .25s;}',
      '& .nu-key:active, &[data-down] .nu-key {scale:1;transform:translateY(6px);box-shadow:0 1px var(--nu-accent),0 3px 4px #0003;transition-duration:.085s;}'
    ].join('\n'),
    init: function press(root) {
      const key = root.querySelector('button');
      let timer;
      key.addEventListener('click', () => {
        root.setAttribute('data-down', '');
        clearTimeout(timer);
        timer = setTimeout(() => root.removeAttribute('data-down'), 110);
      });
    }
  }),
  motion({
    id: 'ripple',
    name: 'Ripple',
    theme: 'line',
    tip: 'Tocca un punto del pulsante. L’onda si espande esattamente da lì.',
    markup: button('<span>Tap</span>'),
    css: [
      '& .nu-key{overflow:hidden;transition:color .2s;}',
      '& .nu-key::before{content:"";position:absolute;inset:0;background:var(--nu-accent);clip-path:circle(0% at var(--x,50%) var(--y,50%));z-index:-1;}',
      '&[data-wave] .nu-key:before {animation:NU_wave 930ms var(--nu-ease) both;}',
      '&[data-wave] .nu-key{animation:NU_ink 930ms both;}',
      '@keyframes NU_wave{0%{clip-path:circle(0% at var(--x) var(--y));}48%,70%{clip-path:circle(145% at var(--x) var(--y));}100%{clip-path:circle(0% at var(--x) var(--y));}}',
      '@keyframes NU_ink{18%,70%{color:var(--nu-dark);}}'
    ].join('\n'),
    init: function ripple(root) {
      const key = root.querySelector('button');
      key.addEventListener('click', (e) => {
        const box = key.getBoundingClientRect();
        const x = e.detail ? e.clientX - box.left : box.width / 2;
        const y = e.detail ? e.clientY - box.top : box.height / 2;
        root.style.setProperty('--x', x + 'px');
        root.style.setProperty('--y', y + 'px');
        root.removeAttribute('data-wave');
        void key.offsetWidth;
        root.setAttribute('data-wave', '');
      });
    }
  }),
  motion({
    id: 'jelly',
    name: 'Jelly',
    tip: 'Premi per comprimere il pulsante. Il rimbalzo conserva il volume.',
    markup: button('Boing'),
    css: [
      '& .nu-key {transform-origin:center; transition:background .28s;}',
      '&[data-bounce] .nu-key{animation:NU_bounce 800ms ease-out;}',
      '@keyframes NU_bounce{0%,100%{transform:scale(1);}15%{transform:scale(1.16,.65);background:var(--nu-accent);}35%{transform:scale(.88,1.18);}51%{transform:scale(1.07,.91);}66%{transform:scale(.97,1.045);background:var(--nu-accent);}82%{transform:scale(1.014,.99);}}'
    ].join('\n'),
    init: function jelly(root) {
      const key = root.querySelector('button');
      key.addEventListener('click', () => {
        root.removeAttribute('data-bounce');
        void key.offsetWidth;
        root.setAttribute('data-bounce', '');
      });
    }
  }),
  motion({
    id: 'magnetic',
    name: 'Magnetic',
    theme: 'line',
    gesture: 'move',
    tip: 'Avvicina il puntatore o trascina il pulsante. Il bordo tratteggiato segna la posizione di riposo.',
    markup: button('Pull'),
    css: [
      '&{padding:21px 24px;}',
      '&:before {content:"";position:absolute;inset:21px 24px;border:1px dashed var(--nu-accent);border-radius:100px;opacity:0;transition:opacity .3s;}',
      '&[data-pull]:before {opacity:.84;}',
      '& .nu-key {touch-action:none;transform:translate(var(--x,0px),var(--y,0px));transition:transform .62s cubic-bezier(.24,1.7,.26,1);}',
      '&[data-pull] .nu-key{transition:transform .18s var(--nu-ease);}',
      '& .nu-key:focus-visible {box-shadow:0 0 0 4px #ff60372b;}'
    ].join('\n'),
    init: function magnet(root) {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      function move(event) {
        if (reduced.matches) return;
        const r = root.getBoundingClientRect();
        const dx = (event.clientX - r.left) / r.width - 0.5;
        const dy = (event.clientY - r.top) / r.height - 0.5;
        root.style.setProperty('--x', Math.max(-24, Math.min(24, dx * 50)) + 'px');
        root.style.setProperty('--y', Math.max(-15, Math.min(15, dy * 34)) + 'px');
        root.setAttribute('data-pull', '');
      }
      function release() {
        root.removeAttribute('data-pull');
        root.style.removeProperty('--x');
        root.style.removeProperty('--y');
      }
      root.addEventListener('pointermove', move);
      root.addEventListener('pointerdown', move);
      root.addEventListener('pointerup', (e) => {
        if (e.pointerType !== 'mouse') release();
      });
      root.addEventListener('pointerleave', release);
      root.addEventListener('pointercancel', release);
      root.querySelector('button').addEventListener('click', (e) => {
        if (e.detail === 0 && !reduced.matches) {
          root.setAttribute('data-pull', '');
          root.style.setProperty('--y', '-11px');
          setTimeout(release, 240);
        }
      });
    }
  }),
  motion({
    id: 'tilt',
    name: '3D Tilt',
    gesture: 'move',
    tip: 'Sposta il puntatore sui bordi. Inclinazione e ombra seguono il punto di contatto.',
    markup: button('Tilt'),
    css: [
      '&{perspective:420px; padding:16px;}',
      '& .nu-key{touch-action:none;transform:rotateX(var(--x,0deg)) rotateY(var(--y,0deg)); transition:transform .54s cubic-bezier(.21,1.47,.36,1),box-shadow .34s;box-shadow:0 1px 0 var(--nu-accent);}',
      '&[data-tilt] .nu-key{box-shadow:var(--side,0px) 7px 0 var(--nu-accent);transition-duration:.16s;transition-timing-function:ease-out;}',
      '& .nu-key:focus-visible{box-shadow:0 6px var(--nu-accent);}'
    ].join('\n'),
    init: function tilt(root) {
      function track(e) {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const r = root.getBoundingClientRect();
        const unit = (p, length) => Math.min(0.5, Math.max(-0.5, p / length - 0.5));
        const x = unit(e.clientX - r.left, r.width),
          y = unit(e.clientY - r.top, r.height);
        root.style.setProperty('--x', -y * 46 + 'deg');
        root.style.setProperty('--y', x * 40 + 'deg');
        root.style.setProperty('--side', -x * 12 + 'px');
        root.setAttribute('data-tilt', '');
      }
      function reset() {
        root.removeAttribute('data-tilt');
        for (const key of ['--x', '--y', '--side']) root.style.removeProperty(key);
      }
      root.addEventListener('pointermove', track);
      root.addEventListener('pointerdown', track);
      root.addEventListener('pointerup', (e) => {
        if (e.pointerType !== 'mouse') reset();
      });
      root.addEventListener('pointerleave', reset);
      root.addEventListener('pointercancel', reset);
      root.querySelector('button').addEventListener('click', (e) => {
        if (!e.detail) {
          root.setAttribute('data-tilt', '');
          root.style.setProperty('--x', '14deg');
          root.style.setProperty('--y', '9deg');
          setTimeout(reset, 360);
        }
      });
    }
  }),
  motion({
    id: 'echo-ring',
    name: 'Echo Ring',
    theme: 'line',
    tip: 'Premi una volta per generare tre onde concentriche.',
    markup: button('Ping<i></i><i></i><i></i>'),
    css: [
      '& .nu-key{min-width:94px;}',
      '& i{position:absolute;inset:0;border:1.6px solid var(--nu-accent);border-radius:99px;opacity:0;pointer-events:none;}',
      '&[data-ping] i{animation:NU_ping 1070ms cubic-bezier(.23,.71,.26,1) both;}',
      '&[data-ping] i:nth-child(2){animation-delay:.105s;}',
      '&[data-ping] i:nth-child(3){animation-delay:.21s;}',
      '@keyframes NU_ping{0%{opacity:0;inset:0}12%{opacity:.94;}100%{opacity:0;inset:-27px;}}'
    ].join('\n'),
    init: function echo(root) {
      const key = root.querySelector('button');
      key.addEventListener('click', () => {
        root.removeAttribute('data-ping');
        void key.offsetWidth;
        root.setAttribute('data-ping', '');
      });
    }
  })
];
