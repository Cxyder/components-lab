import { study, symbol, line, tick, sr } from './factory.mjs';

// Each key exports one SVG, its own motion and one of three small handlers.
function toggle(root) {
  const key = root.querySelector('button');
  key.addEventListener('click', () => {
    const value = key.getAttribute('aria-pressed') !== 'true';
    key.setAttribute('aria-pressed', String(value));
    root.dispatchEvent(new CustomEvent('numen:toggle', { bubbles: true, detail: { value } }));
  });
}
// The menu rests on a single horizontal stroke before unfolding in either direction.
function foldMenu(root) {
  const button = root.querySelector('button');
  const svg = button.querySelector('svg');
  const ink = Array.from(svg.querySelectorAll('path'));
  const pulse = svg.querySelector('circle');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = () => parseFloat(getComputedStyle(root).getPropertyValue('--nu-tempo'));
  let strokes = [],
    echo;
  function stop() {
    for (const animation of strokes) animation.cancel();
    echo?.cancel();
  }
  button.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || calm.matches || !pulse.animate) return;
    const rect = svg.getBoundingClientRect();
    pulse.setAttribute('cx', (24 * (event.clientX - rect.x)) / rect.width);
    pulse.setAttribute('cy', (24 * (event.clientY - rect.y)) / rect.height);
    echo?.cancel();
    echo = pulse.animate(
      [
        { opacity: 0.55, transform: 'scale(.12)' },
        { opacity: 0, transform: 'scale(1)' }
      ],
      { duration: duration() * 0.72, easing: 'cubic-bezier(.18,.6,.3,1)' }
    );
  });
  root.addEventListener('numen:toggle', (e) => {
    if (calm.matches || !button.animate) return stop();
    if (strokes.some((a) => a.playState === 'running')) {
      // Reverse all three strokes at one shared instant. An asynchronous
      // reverse can otherwise advance an extra frame on a busy display.
      const time = strokes[0].currentTime;
      const rate = -strokes[0].playbackRate;
      for (const stroke of strokes) {
        stroke.playbackRate = rate;
        stroke.currentTime = time;
      }
      return;
    }
    // Time, half-gap, angle and centre bar width. A return starts turning
    // immediately rather than playing the final settling motion backwards.
    const keys = e.detail.value
      ? [
          [0, 6.35, 0, 1],
          [0.08, 6.35, 0, 1],
          [0.17, 4.35, 0, 0.7],
          [0.24, 2.4, 0, 0.32],
          [0.32, 0, 0, 0],
          [0.43, 0, 0, 0],
          [0.5, 0, 6, 0],
          [0.59, 0, 20, 0],
          [0.7, 0, 40, 0],
          [0.79, 0, 48, 0],
          [0.87, 0, 47, 0],
          [1, 0, 45, 0]
        ]
      : [
          [0, 0, 45, 0],
          [0.07, 0, 45, 0],
          [0.19, 0, 29, 0],
          [0.31, 0, 12, 0],
          [0.4, 0, 0, 0],
          [0.51, 0, 0, 0],
          [0.61, 2.5, 0, 0.35],
          [0.74, 5.6, 0, 0.83],
          [0.83, 6.95, 0, 1],
          [1, 6.35, 0, 1]
        ];
    const length = duration();
    strokes = ink.map((line, i) => {
      const side = i - 1;
      const frames = keys.map(([offset, gap, angle, width]) =>
        side
          ? { offset, transform: 'translateY(' + side * gap + 'px) rotate(' + -side * angle + 'deg)' }
          : { offset, transform: 'scaleX(' + width + ')', opacity: width > 0 ? 1 : 0 }
      );
      return line.animate(frames, { duration: length });
    });
    calm.addEventListener('change', stop, { once: true });
    strokes[0].onfinish = strokes[0].oncancel = () => calm.removeEventListener('change', stop);
  });
}
function moment(root) {
  const key = root.querySelector('button');
  const note = root.querySelector('[role=status]');
  key.addEventListener('click', () => {
    if (root.hasAttribute('data-run')) return;
    const length = Number.parseFloat(getComputedStyle(root).getPropertyValue('--nu-tempo'));
    root.setAttribute('data-run', '');
    key.setAttribute('aria-busy', 'true');
    // A local preview only. In an app, finish on the operation's real outcome.
    setTimeout(() => {
      key.removeAttribute('aria-busy');
      root.setAttribute('data-finished', '');
      note.textContent = note.dataset.done;
      setTimeout(() => {
        root.removeAttribute('data-run');
        root.removeAttribute('data-finished');
        note.textContent = '';
      }, 850);
    }, length);
  });
}
function clipboard(root) {
  const key = root.querySelector('button');
  const note = root.querySelector('[role=status]');
  let restore;
  key.addEventListener('click', async () => {
    if (key.hasAttribute('aria-busy') || root.inert) return;
    clearTimeout(restore);
    key.setAttribute('aria-busy', 'true');
    delete root.dataset.error;
    try {
      await navigator.clipboard.writeText(key.dataset.text);
      root.setAttribute('data-run', '');
      note.textContent = 'Copied';
    } catch {
      root.removeAttribute('data-run');
      root.setAttribute('data-error', '');
      note.textContent = 'Copy unavailable';
    } finally {
      key.removeAttribute('aria-busy');
      restore = setTimeout(() => {
        root.removeAttribute('data-run');
        root.removeAttribute('data-error');
        note.textContent = '';
      }, 1500);
    }
  });
}
const keyFace = [
  '& button{--nu-snap:cubic-bezier(.21,.89,.24,1.16);position:relative;width:64px;height:64px;border-radius:17px;display:grid;place-items:center;isolation:isolate;color:#f5f4ee;background:linear-gradient(161deg,#343437,#1e1e20 82%);box-shadow:0 6px 12px #0004,0 1px 2px #0009,inset 0 0 0 1px #ffffff20,inset 0 2px 1px #ffffff10;transition:scale .34s var(--nu-snap),transform .3s var(--nu-ease),color .2s,box-shadow .3s;}',
  '& button:before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:linear-gradient(170deg,white,#deddd9);box-shadow:inset 0 -2px 1px #0001;opacity:0;transition:opacity .24s var(--nu-ease);}',
  '& button:after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;box-shadow:inset 0 0 0 1px var(--nu-accent);opacity:0;transition:opacity .27s;}',
  '@media(hover:hover){& button:hover{transform:translateY(-1px);} & button:hover:after{opacity:.54;}}',
  '& button:active:after{opacity:.9;} & button:active{scale:.91;transform:translateY(1px);transition-duration:.075s;}',
  '& button svg{width:32px;height:32px;overflow:visible;pointer-events:none;}',
  '& svg *{transform-origin:12px 12px;}'
];
const light =
  '& button[aria-pressed=true]:before,&[data-finished] button:before{opacity:1;} & button[aria-pressed=true],&[data-finished] button{color:#121214;}';
function glyph(id, name, label, tip, shape, css, opts = {}) {
  const init = opts.done ? moment : opts.copy ? clipboard : toggle;
  const attrs = opts.done ? '' : opts.copy ? ' data-text="Numen Components"' : ' aria-pressed="false"';
  const notice =
    opts.done || opts.copy
      ? '<span role="status" class="nu-sr" data-done="' + (opts.done || '') + '"></span>'
      : '';
  return study({
    kind: 'icon',
    group: 'Icone',
    id: 'icon-' + id,
    name,
    tip,
    gesture: opts.copy ? 'copy' : 'click',
    markup:
      '<button type="button" aria-label="' +
      label +
      '"' +
      attrs +
      '>' +
      symbol(shape) +
      '</button>' +
      notice,
    css: [...keyFace, ...(opts.light ? [light] : []), ...(notice ? [sr] : []), ...css],
    setup: opts.setup,
    init
  });
}
const flashes =
  '<g class="nu-flash">' +
  [0, 45, 90, 135, 180, 225, 270, 315]
    .map((a) => '<path transform="rotate(' + a + ')" d="M12 -1v-2.8"/>')
    .join('') +
  '</g>';
const spark = [
  '& .nu-flash{opacity:0;stroke-width:1.55;color:var(--nu-on-dark);}',
  '& [aria-pressed=true] .nu-flash{animation:NU_ray var(--nu-tempo) var(--nu-ease) both;}',
  '@keyframes NU_ray{0%,22%{opacity:0;transform:scale(.62);}42%{opacity:1;}100%{opacity:0;transform:scale(1.34);}}'
];
export default [
  glyph(
    'menu',
    'Menu to Close',
    'Menu',
    'La linea centrale si accorcia. Le altre si riuniscono, si fermano un istante e si aprono a X. Premi di nuovo per tornare al menu.',
    line('M3 12h18', 'top') +
      line('M3 12h18', 'mid') +
      line('M3 12h18', 'bottom') +
      '<circle class="nu-ripple" cx="12" cy="12" r="13"/>',
    [
      '& button{overflow:hidden;transition:scale .28s var(--nu-snap),transform .3s var(--nu-ease),color calc(var(--nu-tempo)*.235) steps(1,end),box-shadow .3s;}',
      '& button:before{transition:opacity calc(var(--nu-tempo)*.44) cubic-bezier(.4,.1,.4,1);}',
      '& button:hover:after{opacity:.22;} & button:active{scale:.93;transition-duration:.065s,.08s,calc(var(--nu-tempo)*.235),.2s;}',
      '& button svg{width:36px;height:36px;stroke-width:2.28;}',
      '& .nu-top{transform:translateY(-6.35px);} & .nu-bottom{transform:translateY(6.35px);}',
      '& [aria-pressed=true] .nu-top{transform:rotate(45deg);}& [aria-pressed=true] .nu-bottom{transform:rotate(-45deg);} & [aria-pressed=true] .nu-mid{transform:scaleX(0);opacity:0;}',
      '& .nu-ripple{transform-box:fill-box;transform-origin:center;opacity:0;vector-effect:non-scaling-stroke;stroke-width:1.15;}'
    ],
    { light: true, setup: foldMenu }
  ),
  glyph(
    'play',
    'Play to Pause',
    'Playback',
    'Il triangolo si divide in due segmenti che si raddrizzano in pausa. Premi di nuovo per ricomporlo.',
    '<rect width="24" height="24"/><rect width="24" height="24"/>',
    [
      '& svg{fill:currentColor;stroke:none;filter:drop-shadow(0 1px 1px #0001);transition:transform var(--nu-tempo) var(--nu-snap);}',
      '& rect{transition:clip-path var(--nu-tempo) cubic-bezier(.29,.98,.18,1);clip-path:polygon(22% 12.5%,51% 28.7%,51% 71.3%,22% 87.5%);}',
      '& rect+rect{clip-path:polygon(49% 27.6%,87% 49.2%,87% 50.8%,49% 72.4%);}',
      '& [aria-pressed=true] rect{clip-path:polygon(22% 17%,42% 17%,42% 83%,22% 83%);}',
      '& [aria-pressed=true] rect+rect{clip-path:polygon(58% 17%,78% 17%,78% 83%,58% 83%);}',
      '& [aria-pressed=true] svg{transform:rotate(0.001deg);animation:NU_settle var(--nu-tempo) var(--nu-snap);}',
      '@keyframes NU_settle{38%{transform:scale(.84) rotate(-5deg);}}'
    ],
    { light: true }
  ),
  glyph(
    'list',
    'Add to List',
    'Add to list',
    'Le due aste del più si accorciano e si inclinano per formare la spunta.',
    line('M4 12h16', 'left') + line('M4 12h16', 'right'),
    [
      '& path{stroke-width:2.45;vector-effect:non-scaling-stroke;transition:transform var(--nu-tempo) cubic-bezier(.2,.8,.2,1.1);}',
      '& .nu-right{transform:rotate(90deg);}',
      '& [aria-pressed=true] .nu-left{transform:translate(-4.45px,2.1px) rotate(45deg) scaleX(.42);}',
      '& [aria-pressed=true] .nu-right{transform:translate(3.1px,-1.2px) rotate(132deg) scaleX(.94);}'
    ],
    { light: true }
  ),
  glyph(
    'copy',
    'Copy Icon',
    'Copy Numen Components',
    'Copia «Numen Components». I due fogli diventano una spunta solo dopo la copia.',
    '<rect x="8" y="8" width="13" height="13" rx="3"/><rect x="3" y="3" width="13" height="13" rx="3"/>' +
      tick,
    [
      '& rect{transition:transform calc(var(--nu-tempo)*.68) var(--nu-ease),opacity calc(var(--nu-tempo)*.44);}',
      '&[data-run] rect:first-child{transform:translate(-2.6px,-2.6px) scale(1.22);opacity:0;} & [aria-busy] rect+rect{transform:translate(1px,1px);}',
      '&[data-run] rect+rect{transform:translate(3px,3px) scale(1.23);stroke-width:1.55;}',
      '& .nu-tick{stroke-dasharray:1;stroke-dashoffset:1;transform:scale(.64);stroke-width:3;transition:stroke-dashoffset .15s;}',
      '&[data-run] .nu-tick{stroke-dashoffset:0;transition:stroke-dashoffset calc(var(--nu-tempo)*.53) ease-out calc(var(--nu-tempo)*.4);}',
      '&[data-run] button:before{opacity:1;} &[data-run] button{color:#131313;}',
      '&[data-error] .nu-sr{position:absolute;top:calc(100% + 6px);width:126px;text-align:center;clip-path:none;height:auto;font-size:11px;color:var(--nu-on-dark);}'
    ],
    { copy: true }
  ),
  glyph(
    'download',
    'Download Icon',
    'Simulate download',
    'La freccia scende nel vassoio e lascia spazio alla spunta. Il file è simulato.',
    line('M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4', 'tray') +
      line('M12 3v11m-5-5 5 5 5-5', 'arrow') +
      tick,
    [
      '& svg{overflow:hidden;} & .nu-tick{transform:translateY(-2.5px) scale(.8);stroke-width:2.45;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .19s;}',
      '&[data-run] .nu-arrow{animation:NU_down var(--nu-tempo) var(--nu-ease) both;}',
      '&[data-run] .nu-tray{animation:NU_land var(--nu-tempo) var(--nu-ease);}',
      '&[data-run] .nu-tick{stroke-dashoffset:0;transition:stroke-dashoffset calc(var(--nu-tempo)*.42) ease-out calc(var(--nu-tempo)*.54);}',
      '@keyframes NU_down{21%{transform:translateY(-2px);}48%,100%{transform:translateY(6px) scaleY(.1);opacity:0;}}',
      '@keyframes NU_land{34%,86%{transform:none;}48%{transform:translateY(2.5px);}65%{transform:translateY(-.8px);}}'
    ],
    { light: true, done: 'Download complete' }
  ),
  glyph(
    'send',
    'Send Icon',
    'Simulate sending',
    'L’aeroplanino prende la rincorsa e lascia una scia. La spunta conferma l’invio simulato.',
    '<g>' +
      line('m3 10 18-7-6.7 18-3.1-8.6zM11.2 12.4 21 3') +
      line('m7 13-4 4m7-1-5 5m7-2-2 2', 'trail') +
      '</g>' +
      tick,
    [
      '& button{overflow:hidden;} & .nu-trail{opacity:0;stroke-width:1.25;color:var(--nu-on-dark);}',
      '& .nu-tick{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .1s;}',
      '&[data-run] g{animation:NU_plane var(--nu-tempo) cubic-bezier(.5,0,.4,1) both;}',
      '&[data-run] .nu-trail{animation:NU_vapor var(--nu-tempo) both;}',
      '&[data-run] .nu-tick{stroke-dashoffset:0;transition:stroke-dashoffset calc(var(--nu-tempo)*.38) ease-out calc(var(--nu-tempo)*.56);}',
      '@keyframes NU_plane{18%{transform:translate(-2px,1.8px) rotate(-7deg);}54%,100%{transform:translate(33px,-33px) rotate(5deg);}}',
      '@keyframes NU_vapor{14%,56%{opacity:0;}25%,43%{opacity:1;}}'
    ],
    { light: true, done: 'Sent' }
  ),

  glyph(
    'pin',
    'Pin',
    'Pin item',
    'La puntina si raddrizza e si fissa con un breve contraccolpo. Premi ancora per staccarla.',
    '<g>' +
      line('M12 14.2V21') +
      line(
        'M8.2 3.4h7.6q1.25 0 1.05 1.3l-1.08 5.2 2.45 2.43q1.1 1.36-.9 1.76H6.65q-1.9-.3-.84-1.76l2.45-2.43L7.18 4.7q-.22-1.3 1.02-1.3Z'
      ) +
      '</g>' +
      line('m5 17 2 1m12-1-2 1', 'hit'),
    [
      '& g{transform:rotate(33deg);transition:transform var(--nu-tempo) var(--nu-snap);} & g path+path{fill:currentColor;fill-opacity:0;transition:fill-opacity calc(var(--nu-tempo)*.6);}',
      '& [aria-pressed=true] g{transform:none;animation:NU_drop var(--nu-tempo) var(--nu-ease);} & [aria-pressed=true] g path+path{fill-opacity:1;}',
      '& .nu-hit{opacity:0;color:var(--nu-on-dark);stroke-width:1.55;} & [aria-pressed=true] .nu-hit{animation:NU_dust var(--nu-tempo);}',
      '@keyframes NU_drop{0%{transform:rotate(33deg);}33%{transform:translateY(-3px) rotate(-6deg);}58%{transform:translateY(1.7px);}78%{transform:translateY(-.8px);}100%{transform:none;}}',
      '@keyframes NU_dust{42%{opacity:0;transform:scale(.62);}62%{opacity:1;}96%{opacity:0;transform:scale(1.26);}}'
    ]
  ),
  glyph(
    'bookmark',
    'Bookmark',
    'Save bookmark',
    'Il segnalibro si riempie dal basso e scatta in posizione con un piccolo lampo.',
    '<g>' +
      line('M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 16.8 5.5 21Z') +
      '<path class="nu-fill" d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 16.8 5.5 21Z"/></g>' +
      flashes,
    [
      ...spark,
      '& .nu-fill{stroke:none;fill:currentColor;clip-path:inset(100% 0 0);transition:clip-path calc(var(--nu-tempo)*.67) var(--nu-ease);}',
      '& [aria-pressed=true] .nu-fill{clip-path:inset(0 0 0);} & [aria-pressed=true] g:first-child{animation:NU_save var(--nu-tempo) var(--nu-ease);}',
      '@keyframes NU_save{24%{transform:translateY(1.7px) scale(.8);}49%{transform:translateY(-1.3px) scale(1.12);}74%{transform:scale(.96);}}'
    ]
  ),
  glyph(
    'delete',
    'Delete Icon',
    'Simulate deletion',
    'Il coperchio si solleva da un lato, il cestino si contrae e torna in posizione. Nessun dato viene eliminato.',
    '<g>' +
      line('M5.5 7.2 6.7 20q.15 1 1.2 1h8.2q1.1 0 1.2-1l1.2-12.8M10 10v7m4-7v7') +
      line('M4 6h16M9 5V3.3h6V5', 'lid') +
      '</g>',
    [
      '& button:before{background:linear-gradient(160deg,color-mix(in srgb,var(--nu-accent) 46%,#222),color-mix(in srgb,var(--nu-accent) 17%,#111));}',
      '&[data-run] button:before{opacity:1;} &[data-run] button{color:var(--nu-light);}',
      '& .nu-lid{transform-origin:19px 6px;} &[data-run] .nu-lid{animation:NU_open var(--nu-tempo) cubic-bezier(.36,.03,.24,1) both;}',
      '&[data-run] g{animation:NU_toss var(--nu-tempo) var(--nu-snap);}',
      '@keyframes NU_open{11%{transform:translateY(1px);}35%,60%{transform:translate(1px,-1px) rotate(65deg);}78%{transform:none;}87%{transform:rotate(11deg);}}',
      '@keyframes NU_toss{18%{transform:translateY(1px) scaleY(.88) rotate(-4deg);}42%{transform:translateY(-.9px) rotate(3deg);}77%{transform:translateY(1px) scaleY(.93);}92%{transform:translateY(-.3px);}}'
    ],
    { done: 'Deleted' }
  ),
  glyph(
    'refresh',
    'Refresh',
    'Simulate refresh',
    'Le frecce accelerano, completano il giro e frenano insieme.',
    line(
      'M4 10a8.2 8.2 0 0 1 14.9-3.1L21 9m0-5.8V9h-5.7M20 14A8.2 8.2 0 0 1 5.1 17.1L3 15m5.7 0H3v5.8'
    ),
    [
      '&[data-run] svg{animation:NU_spin var(--nu-tempo) cubic-bezier(.39,-.06,.22,1.06);}',
      '@keyframes NU_spin{0%{transform:none;}48%{color:var(--nu-on-dark);transform:rotate(243deg) scale(.87);}100%{transform:rotate(360deg);}}'
    ],
    { done: 'Updated' }
  ),
  glyph(
    'mute',
    'Mute',
    'Mute microphone',
    'Il tratto diagonale attraversa il microfono, separando i due lati. Premi ancora per riattivare l’icona.',
    '<g>' +
      line('M7 8.5v-2a5 5 0 0 1 10 0v4.3q0 2.5-2.1 4M20.5 10.5q0 4.7-3.85 7.07', 'upper') +
      line(
        'M7 8.45v2.35q0 5 5 5a5 5 0 0 0 2.95-1.02M3.5 10.5a8.5 8.5 0 0 0 13.2 7.08M12 19V22M9 22h6',
        'lower'
      ) +
      '</g><path class="nu-slash" pathLength="1" d="M2.5 2.5 21.5 21.5"/>',
    [
      '& g{transform:scale(.92);} & .nu-slash{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset calc(var(--nu-tempo)*.75) var(--nu-ease);color:var(--nu-on-dark);}',
      '& .nu-upper,& .nu-lower{transition:transform var(--nu-tempo) var(--nu-snap),opacity calc(var(--nu-tempo)*.5);}',
      '& [aria-pressed=true] .nu-upper{transform:translate(1.6px,-1.6px);opacity:.7;} & [aria-pressed=true] .nu-lower{transform:translate(-1.25px,1.3px);opacity:.7;}',
      '& [aria-pressed=true] .nu-slash{stroke-dashoffset:0;}'
    ]
  ),
  glyph(
    'visibility',
    'Show to Hide',
    'Hide content',
    'La palpebra segue la curva dell’occhio. Le ciglia si aprono appena prima della chiusura.',
    '<g class="nu-eye">' +
      line('M2 12Q12 -1 22 12Q12 25 2 12Z') +
      '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/></g><g class="nu-rest">' +
      line('M2 10Q12 18 22 10') +
      line('M5 12 3 15m6-1-1 3.6m7-3.6 1 3.6m3-5.6 2 3', 'lashes') +
      '</g>',
    [
      '& .nu-eye,& .nu-rest,& .nu-lashes,& circle{transition:transform var(--nu-tempo) var(--nu-snap),opacity calc(var(--nu-tempo)*.35);}',
      '& .nu-rest{transform:scaleY(.06);opacity:0;} & .nu-lashes{transform:scaleY(.01);}',
      '& [aria-pressed=true] .nu-eye{transform:scaleY(.04);opacity:0;} & [aria-pressed=true] circle{transform:scale(.1);}',
      '& [aria-pressed=true] .nu-rest,& [aria-pressed=true] .nu-lashes{transform:none;opacity:1;} & [aria-pressed=true] .nu-lashes{transition-delay:calc(var(--nu-tempo)*.21);}'
    ]
  )
];
