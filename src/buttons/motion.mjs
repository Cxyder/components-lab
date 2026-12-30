import { define, button } from '../component.mjs';

const motion = (options) => define({ group: 'Movimento', ...options });

export default [
  motion({
    id: 'press-down',
    name: 'Press Down',
    tip: 'Premi e rilascia. Il pulsante affonda fino alla base, poi torna in posizione.',
    markup: button('<span>Press</span>'),
    css: [
      '& .nu-key{padding:0;min-height:calc(49px + var(--nu-depth));box-shadow:0 10px 24px #0004;background:transparent;}',
      '& .nu-key:before, & span{position:absolute;inset:0 0 calc(var(--nu-depth) + 1px);border-radius:inherit;}',
      '& .nu-key:before{content:"";transform:translateY(calc(var(--nu-depth) + 1px));background:var(--nu-accent);}',
      '& span{display:grid;place-items:center;background:linear-gradient(180deg,#fff,var(--nu-light));box-shadow:inset 0 1px #fff,0 3px 4px #0002;transition:transform calc(250ms + var(--nu-bounce)*3ms) cubic-bezier(.16,calc(1 + var(--nu-bounce)*.01),.32,1);}',
      '& .nu-key:active{scale:1;}',
      '& .nu-key:active span,&[data-down] span{transform:translateY(var(--nu-depth));transition:transform calc(42ms + var(--nu-resistance)*1ms) cubic-bezier(.4,0,.7,1);}'
    ].join('\n'),
    init: function press(root) {
      const key = root.querySelector('button');
      let timer,
        started = 0;
      key.addEventListener('pointerdown', (e) => {
        if (e.isPrimary && e.button === 0) started = performance.now();
      });
      key.addEventListener('click', (event) => {
        const elapsed = event.detail ? performance.now() - started : 0;
        root.setAttribute('data-down', '');
        clearTimeout(timer);
        timer = setTimeout(() => root.removeAttribute('data-down'), Math.max(0, 142 - elapsed));
      });
    }
  }),
  motion({
    id: 'ripple',
    name: 'Ripple',
    theme: 'line',
    tip: 'Tocca un punto del pulsante. L’onda si espande esattamente da lì.',
    markup: button('<i aria-hidden="true"></i><span>Tap</span>'),
    css: [
      '& .nu-key{overflow:hidden;}',
      '& i{position:absolute;left:50%;top:50%;width:228%;aspect-ratio:1;border-radius:50%;background:var(--nu-accent);box-shadow:inset 0 0 0 3px #ffffff38;transform:translate(-50%,-50%) scale(0);opacity:0;pointer-events:none;}',
      '& span{position:relative;}'
    ].join('\n'),
    init: function ripple(root) {
      const key = root.querySelector('button'),
        wave = key.querySelector('i'),
        label = key.querySelector('span');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      let fill, ink;
      key.addEventListener('click', (e) => {
        const box = e.detail ? key.getBoundingClientRect() : null;
        // Percentages also work inside a scaled demo or a zoomed container.
        const position = (p, start, size) => Math.max(0, Math.min(1, (p - start) / size)) * 100 + '%';
        wave.style.left = box?.width ? position(e.clientX, box.left, box.width) : '50%';
        wave.style.top = box?.height ? position(e.clientY, box.top, box.height) : '50%';
        fill?.cancel();
        ink?.cancel();
        const timing = {
          duration: reduced.matches ? 290 : Number(root.dataset.duration),
          easing: 'linear'
        };
        const full = 'translate(-50%,-50%) scale(1)';
        fill = wave.animate(
          [
            {
              transform: reduced.matches ? full : 'translate(-50%,-50%) scale(.02)',
              opacity: 1,
              easing: 'cubic-bezier(.18,.67,.29,1)'
            },
            { transform: full, opacity: 1, offset: 0.49 },
            { transform: full, opacity: 1, offset: 0.65 },
            { transform: full, opacity: 0 }
          ],
          timing
        );
        ink = label.animate(
          [
            { color: 'var(--nu-light)' },
            { color: 'var(--nu-ink)', offset: 0.16 },
            { color: 'var(--nu-ink)', offset: 0.7 },
            { color: 'var(--nu-light)' }
          ],
          timing
        );
      });
    }
  }),
  motion({
    id: 'jelly',
    name: 'Jelly',
    tip: 'Premi per comprimere il pulsante. Il rimbalzo conserva il volume.',
    markup: button('Boing'),
    css: '& .nu-key{transform-origin:50% 62%;}',
    init: function jelly(root) {
      const key = root.querySelector('button');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      let bounce;
      key.addEventListener('click', () => {
        bounce?.cancel();
        const a = Number(root.dataset.elasticity) / 100;
        const steps = [
          [0, 1],
          [0.14, 1 + a],
          [0.33, 1 - 0.7 * a],
          [0.51, 1 + 0.37 * a],
          [0.69, 1 - 0.18 * a],
          [0.85, 1 + 0.065 * a],
          [1, 1]
        ];
        bounce = key.animate(
          steps.map(([offset, x]) => ({
            offset,
            easing: 'cubic-bezier(.38,0,.32,1)',
            transform: reduced.matches ? 'none' : 'scale(' + x + ',' + 1 / x + ')',
            color: offset === 0 || offset >= 0.85 ? 'var(--nu-dark)' : 'var(--nu-ink)',
            backgroundColor: offset === 0 || offset >= 0.85 ? 'var(--nu-light)' : 'var(--nu-accent)'
          })),
          { duration: reduced.matches ? 245 : Number(root.dataset.duration) }
        );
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
      '& .nu-key{touch-action:pan-y pinch-zoom;transform:translate(0,0);transition:transform var(--nu-return) cubic-bezier(.19,1.43,.25,1);}',
      '&[data-pull] .nu-key{transform:translate(calc(var(--nu-pull)*var(--x)),calc(var(--nu-pull)*var(--y)));transition:transform .17s var(--nu-ease);}',
      '& .nu-key:focus-visible {box-shadow:0 0 0 4px color-mix(in srgb,var(--nu-accent) 18%,transparent);}'
    ].join('\n'),
    init: function magnet(root, follow) {
      follow(root, root, 'data-pull', (x, y) => {
        root.style.setProperty('--x', Math.tanh(x * 2.35).toFixed(4));
        root.style.setProperty('--y', (0.625 * Math.tanh(y * 2.4)).toFixed(4));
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
      '& .nu-key{touch-action:pan-y pinch-zoom;transform:rotateX(0) rotateY(0);transition:transform var(--nu-return) cubic-bezier(.21,1.32,.36,1);}',
      '& .nu-key:before{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:0 6px var(--nu-accent);opacity:0;transition:opacity .32s,transform .28s;}',
      '&[data-tilt] .nu-key{transform:rotateX(calc(var(--x) * var(--nu-angle))) rotateY(calc(var(--y) * var(--nu-angle)));transition:transform .18s var(--nu-ease);}',
      '&[data-tilt] .nu-key:before{opacity:1;transform:translate(var(--side),1px);z-index:-1;}',
      '& .nu-key:focus-visible{box-shadow:0 6px var(--nu-accent);}'
    ].join('\n'),
    init: function tilt(root, follow) {
      follow(root, root, 'data-tilt', (x, y) => {
        root.style.setProperty('--x', (-2 * y).toFixed(4));
        root.style.setProperty('--y', (2 * x).toFixed(4));
        root.style.setProperty('--side', (-x * 9).toFixed(2) + 'px');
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
      '& i{position:absolute;inset:0;border:1.6px solid var(--nu-accent);border-radius:99px;opacity:0;pointer-events:none;}'
    ].join('\n'),
    init: function echo(root) {
      const key = root.querySelector('button');
      const rings = [...root.querySelectorAll('i')];
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const waves = [];
      key.addEventListener('click', () => {
        rings.forEach((element, i) => {
          waves[i]?.cancel();
          waves[i] = element.animate(
            [
              { opacity: 0, transform: 'scale(1)' },
              { opacity: 0.85 - i * 0.13, offset: 0.14 },
              { opacity: 0, transform: reduced.matches ? 'scale(1)' : 'scale(1.48,2.1)' }
            ],
            {
              duration: reduced.matches ? 300 : Number(root.dataset.duration),
              delay: reduced.matches ? 0 : i * Number(root.dataset.gap),
              easing: 'cubic-bezier(.24,.63,.3,1)'
            }
          );
        });
      });
    }
  })
];
