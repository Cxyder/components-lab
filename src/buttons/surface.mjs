import { define, button } from '../component.mjs';
import { icon } from '../icons.mjs';

const surface = (options) =>
  define({ group: 'Superficie', theme: 'line', gesture: 'hover', ...options });

export default [
  surface({
    id: 'fill-sweep',
    name: 'Fill Sweep',
    tip: 'Sfiora il pulsante. Il colore entra da sinistra e prosegue verso destra quando esci.',
    markup: button('Hover'),
    css: [
      '& .nu-key {overflow:hidden;transition:color .25s .08s;}',
      '& .nu-key::before{content:"";position:absolute;inset:0 -16%;border-radius:100px;background:var(--nu-accent);transform:translateX(110%);transition:transform .47s var(--nu-ease);z-index:-1;}',
      '&[data-hot] .nu-key{color:var(--nu-dark);}',
      '&[data-hot] .nu-key::before{transform:none;animation:NU_enter .47s var(--nu-ease);}',
      '@keyframes NU_enter{from{transform:translateX(-110%)}to{transform:none}}'
    ].join('\n')
  }),
  surface({
    id: 'border-draw',
    name: 'Border Draw',
    tip: 'Due tratti partono da punti opposti e chiudono il contorno.',
    markup: button(
      'Explore<svg aria-hidden="true" viewBox="0 0 124 48" fill="none"><rect x="1.5" y="1.5" width="121" height="45" rx="22.5" pathLength="100"/></svg>'
    ),
    css: [
      '& .nu-key{width:124px;height:48px;box-shadow:inset 0 0 0 1px #777772;}',
      '& svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}',
      '& rect{stroke:var(--nu-accent);stroke-width:3;stroke-linecap:round;stroke-dasharray:0 50;stroke-dashoffset:11;opacity:0;transition:stroke-dasharray .52s var(--nu-ease),stroke-dashoffset .52s var(--nu-ease),opacity .26s .16s;}',
      '&[data-hot] rect{stroke-dasharray:50 0;stroke-dashoffset:32;opacity:1;transition-delay:0s;}'
    ].join('\n')
  }),
  surface({
    id: 'shine',
    name: 'Shine',
    theme: 'light',
    tip: 'Una striscia di luce attraversa il pulsante e accende due stelle.',
    markup: button('<i></i>Go Pro' + icon('sparkle', true) + icon('sparkle', true)),
    css: [
      '& i{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:-1;}',
      '& i:before{content:"";position:absolute;width:60%;inset:-1px auto -1px 0;background:linear-gradient(90deg,transparent 11%,var(--nu-accent) 15% 29%,transparent 30% 34%,var(--nu-accent) 35% 64%,#ffbba4 65%,transparent);transform:translateX(-130%) skew(-19deg);}',
      '&[data-hot] i:before{animation:NU_light .66s cubic-bezier(.15,.55,.42,1) both;}',
      '& svg{position:absolute;color:var(--nu-accent);width:18px;height:18px;top:-10px;left:-4px;scale:0;}',
      '& svg+svg{left:auto;top:auto;bottom:-6px;right:-5px;width:14px;height:14px;}',
      '&[data-hot] svg{animation:NU_glint .75s .26s ease-out both;}',
      '&[data-hot] svg+svg{animation-delay:.39s;}',
      '@keyframes NU_light{to{transform:translateX(201%) skew(-19deg);}}',
      '@keyframes NU_glint{0%,100%{scale:0;rotate:0deg;}40%{scale:1;rotate:55deg;}100%{rotate:145deg;}}'
    ].join('\n')
  }),
  surface({
    id: 'pixel-fill',
    name: 'Pixel Fill',
    tip: 'Punta il pulsante per accendere i pixel a cascata. Esci per invertirne il percorso.',
    markup: button('<span aria-hidden="true"></span>Start'),
    css: [
      '& .nu-key{width:120px;overflow:hidden;transition:color .24s .13s;}',
      '& span{position:absolute;inset:0;display:grid;grid-template-columns:repeat(15,1fr);grid-template-rows:repeat(6,1fr);z-index:-1;}',
      '& i{opacity:0;background:var(--nu-accent);transition:opacity .13s var(--t);}',
      '&[data-hot] .nu-key{color:var(--nu-dark);}',
      '&[data-hot] i{opacity:1;}'
    ].join('\n'),
    init: function pixels(root) {
      const grid = root.querySelector('span');
      const pieces = document.createDocumentFragment();
      for (let i = 0; i < 90; i++) {
        const bit = document.createElement('i');
        const delay = 22 * (i % 15) + ((i * 47) % 169);
        bit.style.setProperty('--t', delay + 'ms');
        pieces.append(bit);
      }
      grid.append(pieces);
    }
  }),
  surface({
    id: 'spotlight',
    name: 'Spotlight',
    gesture: 'move',
    tip: 'Sposta la luce con il puntatore. Sul telefono puoi trascinarla con il dito.',
    markup: button('<span>Look</span><span aria-hidden="true">Look</span>'),
    css: [
      '& .nu-key{touch-action:pan-y;}',
      '& span+span{display:grid;place-items:center;position:absolute;inset:0;border-radius:inherit;background:var(--nu-accent);color:var(--nu-dark);clip-path:circle(0 at var(--x,50%) var(--y,50%));transition:clip-path .33s var(--nu-ease);}',
      '&[data-light] span+span, & .nu-key:focus-visible span+span{clip-path:circle(32px at var(--x,50%) var(--y,50%));}',
      '&[data-light] span+span{transition-duration:.13s;}'
    ].join('\n'),
    init: function spotlight(root) {
      const key = root.querySelector('button');
      let off;
      function show(event) {
        clearTimeout(off);
        const box = key.getBoundingClientRect();
        const fixed = matchMedia('(prefers-reduced-motion: reduce)').matches;
        root.style.setProperty('--x', fixed ? '50%' : event.clientX - box.x + 'px');
        root.style.setProperty('--y', fixed ? '50%' : event.clientY - box.y + 'px');
        root.setAttribute('data-light', '');
      }
      function fade() {
        off = setTimeout(() => root.removeAttribute('data-light'), 210);
      }
      for (const kind of ['pointerenter', 'pointermove', 'pointerdown'])
        key.addEventListener(kind, show);
      key.addEventListener('pointerup', (e) => {
        if (e.pointerType !== 'mouse') fade();
      });
      key.addEventListener('pointerleave', fade);
      key.addEventListener('pointercancel', fade);
    }
  }),
  surface({
    id: 'liquid-fill',
    name: 'Liquid Fill',
    tip: 'Il livello sale con due onde sovrapposte e scende quando allontani il puntatore.',
    markup: button(
      '<i aria-hidden="true"><svg viewBox="0 0 360 70" preserveAspectRatio="none"><path opacity=".5" d="M0 9Q30 0 60 9T120 9T180 9T240 9T300 9T360 9V70H0Z"/><path d="M0 9Q30 21 60 9T120 9T180 9T240 9T300 9T360 9V70H0Z"/></svg></i>Fill up'
    ),
    css: [
      '& .nu-key{transition:color .33s .13s;box-shadow:inset 0 0 0 1.3px #d1d1cb;}',
      '& i{position:absolute;inset:4px;overflow:hidden;z-index:-1;border-radius:inherit;}',
      '& svg{display:block;width:300%;height:160%;position:absolute;left:0;bottom:0;fill:var(--nu-accent);transform:translate(-66.6%,103%);transition:transform .69s cubic-bezier(.24,.62,.34,1);}',
      '&[data-hot] svg{transform:translate(0,0);transition-duration:.97s;}',
      '&[data-hot] .nu-key{color:var(--nu-dark);}'
    ].join('\n')
  })
];
