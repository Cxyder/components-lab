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
      '& .nu-key {overflow:hidden;transition:color .2s .055s,scale .2s;}',
      '& .nu-key::before{content:"";position:absolute;inset:0 -18%;border-radius:100px;background:var(--nu-accent);transform:translateX(107%);transition:transform calc(var(--nu-sweep)*.88) cubic-bezier(.36,.03,.18,1);z-index:-1;}',
      '&[data-hot] .nu-key{color:var(--nu-ink);}',
      '&[data-hot] .nu-key::before{transform:none;animation:NU_enter var(--nu-sweep) cubic-bezier(.23,.71,.18,1);}',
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
      '& svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;}',
      '& rect{stroke:var(--nu-accent);stroke-width:var(--nu-stroke);stroke-linecap:round;stroke-dasharray:0 50;stroke-dashoffset:10;opacity:0;transition:stroke-dasharray var(--nu-trace) var(--nu-ease),stroke-dashoffset var(--nu-trace) var(--nu-ease),opacity .26s .16s;}',
      '&[data-hot] rect{stroke-dasharray:50 0;stroke-dashoffset:35;opacity:1;transition-delay:0s;}'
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
      '& i:before{content:"";position:absolute;width:60%;inset:-1px auto -1px 0;background:linear-gradient(90deg,transparent 3%,color-mix(in srgb,var(--nu-accent) 46%,transparent) 17%,#fff 22% 26%,transparent 29% 33%,var(--nu-accent) 52%,color-mix(in srgb,var(--nu-accent) 30%,white) 65%,transparent);transform:translateX(-130%) skew(-19deg);}',
      '&[data-hot] i:before{animation:NU_light var(--nu-glint) cubic-bezier(.28,.65,.38,1) both;}',
      '& svg{position:absolute;color:var(--nu-accent);width:18px;height:18px;top:-10px;left:-4px;scale:0;}',
      '& svg+svg{left:auto;top:auto;bottom:-6px;right:-5px;width:14px;height:14px;}',
      '&[data-hot] svg{animation:NU_glint .71s .08s ease-out both;}',
      '&[data-hot] svg+svg{animation-delay:calc(var(--nu-glint)*.505);}',
      '@keyframes NU_light{to{transform:translateX(201%) skew(-19deg);}}',
      '@keyframes NU_glint{0%{scale:.1;opacity:0;rotate:-18deg;}38%{scale:1;opacity:1;rotate:34deg;}100%{scale:.15;opacity:0;rotate:119deg;}}'
    ].join('\n')
  }),
  surface({
    id: 'pixel-fill',
    name: 'Pixel Fill',
    tip: 'Punta il pulsante per accendere i pixel a cascata. Esci per invertirne il percorso.',
    markup: button('<span aria-hidden="true">' + '<i></i>'.repeat(6) + '</span>Start'),
    css: [
      '& .nu-key{width:120px;overflow:hidden;transition:color .16s calc(var(--nu-pixels)*.39),scale .2s;}',
      '& span{position:absolute;inset:0;display:grid;grid-template-rows:repeat(6,1fr);z-index:-1;}',
      '& i{position:relative;background:var(--nu-accent);transform:translateX(-120%);transition:transform var(--nu-pixels) steps(18,end) calc(105ms - var(--t));}',
      '& i:after{content:"";position:absolute;left:106.6667%;width:6.6667%;height:100%;top:0;background:inherit;}',
      '& i:nth-child(1){--t:95ms;} & i:nth-child(2){--t:28ms;} & i:nth-child(3){--t:64ms;} & i:nth-child(4){--t:0ms;} & i:nth-child(5){--t:49ms;} & i:nth-child(6){--t:86ms;}',
      '& i:nth-child(3n):after{left:113.3333%;}',
      '&[data-hot] .nu-key{color:var(--nu-ink);}',
      '&[data-hot] i{transform:none;transition-delay:var(--t);}'
    ].join('\n')
  }),
  surface({
    id: 'spotlight',
    name: 'Spotlight',
    gesture: 'move',
    tip: 'Sposta la luce con il puntatore. Sul telefono puoi trascinarla con il dito.',
    markup: button('<span>Look</span><span aria-hidden="true">Look</span>'),
    css: [
      '& .nu-key{touch-action:pan-y pinch-zoom;}',
      '& span+span{display:grid;place-items:center;position:absolute;inset:0;border-radius:inherit;background:var(--nu-accent);color:var(--nu-ink);clip-path:circle(0 at var(--x,50%) var(--y,50%));transition:clip-path .32s cubic-bezier(.22,.74,.3,1);}',
      '&[data-light] span+span, & .nu-key:focus-visible span+span{clip-path:circle(var(--nu-radius) at var(--x,50%) var(--y,50%));}',
      '&[data-light] span+span{transition-duration:var(--nu-follow);}'
    ].join('\n'),
    init: function spotlight(root, follow) {
      follow(root, root.querySelector('button'), 'data-light', (x, y) => {
        root.style.setProperty('--x', ((x + 0.5) * 100).toFixed(2) + '%');
        root.style.setProperty('--y', ((y + 0.5) * 100).toFixed(2) + '%');
      });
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
      '& .nu-key{transition:color .24s calc(var(--nu-rise)*.22);box-shadow:inset 0 0 0 1.3px #d1d1cb;}',
      '& i{position:absolute;inset:4px;overflow:hidden;z-index:-1;border-radius:inherit;}',
      '& svg{display:block;width:300%;height:166%;position:absolute;left:0;bottom:0;fill:var(--nu-accent);transform:translateY(103%);transition:transform calc(var(--nu-rise)*.73) cubic-bezier(.32,.08,.28,.96);}',
      '& path{transform:translateX(-66.6667%);transition:transform var(--nu-wave) cubic-bezier(.18,.37,.31,1);}',
      '& path+path{transform:translateX(0);transition-duration:calc(var(--nu-wave)*1.2);}',
      '&[data-hot] svg{transform:translateY(0);transition-duration:var(--nu-rise);}',
      '&[data-hot] path{transform:translateX(0);} &[data-hot] path+path{transform:translateX(-66.6667%);}',
      '&[data-hot] .nu-key{color:var(--nu-ink);}'
    ].join('\n')
  })
];
