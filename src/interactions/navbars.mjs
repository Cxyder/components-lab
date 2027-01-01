import { define } from '../component.mjs';
import { navigation, magnet, liquid, dock } from './nav-motion.mjs';

const destinations = [
  ['Home', 'M3 10.1 12 3l9 7.1V21h-6v-7H9v7H3Z'],
  [
    'Work',
    'M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM2 10q10 6 20 0M12 12.9V15'
  ],
  [
    'About',
    'M16.4 7.2a4.4 4.4 0 1 1-8.8 0 4.4 4.4 0 0 1 8.8 0ZM3.7 21c.1-4.1 3.4-6.5 8.3-6.5s8.2 2.4 8.3 6.5'
  ],
  ['Contact', 'M3 4.8h18v14.4H3ZM3.2 5.2 12 13l8.8-7.8'],
  ['Saved', 'M6.7 3h10.6A1.7 1.7 0 0 1 19 4.7V21l-7-4.8L5 21V4.7A1.7 1.7 0 0 1 6.7 3Z'],
  ['Stars', 'm12 2.4 3.1 6.1 6.8 1-4.95 4.8 1.16 6.8L12 17.9l-6.11 3.2 1.16-6.8-4.95-4.8 6.8-1Z']
];

const symbol = (d) =>
  '<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  d +
  '"/></svg>';
// The showcase supplies its own mark. A copied bar starts with an empty logo slot.
const badge = '<span class="nu-sign" aria-hidden="true"></span>';
const surface = [
  '&{display:block;width:min(100%,560px);min-width:0;container-type:inline-size;color:#f5f4ee;font:600 15px/1.2 system-ui,sans-serif;letter-spacing:-.018em;--nu-text:#efefeb;--nu-shadow:#0009;}',
  '& nav{--nu-pad:clamp(4px,1.15cqi,7px);display:flex;align-items:center;width:100%;padding:var(--nu-pad);margin:0;min-width:0;color:var(--nu-text);font-size:clamp(11.5px,3.9cqi,16px);user-select:none;-webkit-user-select:none;}',
  '& .nu-links{position:relative;display:flex;isolation:isolate;align-items:stretch;width:100%;min-width:0;--nu-count:4;--nu-index:0;}',
  '& a{font:inherit;letter-spacing:inherit;text-decoration:none;position:relative;flex:1 1 0;min-width:0;min-height:44px;display:grid;place-items:center;white-space:nowrap;line-height:1.2;height:clamp(44px,9.3cqi,52px);color:var(--nu-text);outline-offset:-2px;border-radius:999px;cursor:pointer;touch-action:pan-y pinch-zoom;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;}',
  '& a:focus-visible{outline:2px solid var(--nu-on-dark);outline-offset:-2px;z-index:3;}',
  '& a:active{scale:.962;}',
  '& .nu-links:dir(rtl){--nu-dir:-1;}',
  '@media(prefers-reduced-motion:reduce){& nav *,& nav *:before,& nav *:after{transition-property:none!important;}}',
  '@media(forced-colors:active){& a[aria-current]{outline:2px solid Highlight;} & a:focus-visible{outline:2px dashed LinkText;}}'
];
const signature = [
  '& .nu-sign{display:grid;place-items:center;flex:none;width:14%;min-width:30px;border-inline-end:1px solid #ffffff24;block-size:clamp(23px,6.6cqi,37px);margin-inline-end:var(--nu-pad);pointer-events:none;}',
  '& .nu-sign:empty{display:var(--nu-sign-display,none);}',
  '& .nu-sign :is(svg,img){width:auto;height:100%;max-width:90%;object-fit:contain;}',
  '@container (max-width:244px){& nav .nu-sign:empty,& nav .nu-sign{display:none;}}'
];
const raised =
  '& nav{border-radius:999px;background:linear-gradient(170deg,#202021,#141415 76%);box-shadow:inset 0 0 0 1px #ffffff18,inset 0 1.5px 1px #ffffff08,0 6px 12px -4px #0006,0 1px 3px #0009;}';
const well =
  '& nav{border-radius:999px;background:linear-gradient(180deg,#0d0d0e,#171718);box-shadow:inset 0 0 0 1px #ffffff16,inset 0 3px 7px #0009,0 1px 1px #ffffff0c;}';
const marker =
  '& .nu-runner{position:absolute;inset-inline-start:0;top:0;bottom:0;pointer-events:none;width:calc(100% / var(--nu-count));transform:translate3d(calc(100% * var(--nu-index) * var(--nu-dir,1)),0,0);}';
const label =
  '& a>span{display:block;transition:transform .26s var(--nu-ease);} & a:active>span{transform:translateY(1px);}';

function bar({ id, name, tip, css, indicator = '', face, init }) {
  const isDock = face === 'dock';
  const links = destinations
    .slice(0, isDock ? 6 : 4)
    .map(([text, path], i) => {
      const attrs = (i ? '' : ' aria-current="page"') + (face ? ' aria-label="' + text + '"' : '');
      const words = '<span>' + text + '</span>';
      const icon = face ? symbol(path) : '';
      const inside = isDock
        ? '<span class="nu-tile">' +
          icon +
          '</span><span class="nu-hint" aria-hidden="true">' +
          text +
          '</span>'
        : face
          ? '<span class="nu-group">' +
            icon +
            '<span class="nu-reveal"><span>' +
            text +
            '</span></span></span>'
          : words;
      return '<a href="#' + text.toLowerCase() + '"' + attrs + '>' + inside + '</a>';
    })
    .join('');
  const markup =
    '<nav aria-label="' +
    name +
    '">' +
    (isDock ? '' : badge) +
    '<div class="nu-links">' +
    indicator +
    links +
    '</div></nav>';
  return {
    ...define({
      kind: 'navbar',
      group: 'Navigazione',
      id,
      name,
      tip,
      gesture: 'navigate',
      theme: 'custom',
      markup,
      css: [...surface, ...(isDock ? [] : signature), ...css].join('\n'),
      setup: navigation,
      init
    }),
    series: 'navigation'
  };
}

const pill = bar({
  id: 'floating-pill',
  name: 'Floating Pill',
  tip: 'Sfiora una voce. La pillola scorre in rilievo e il trattino la segue con un lieve ritardo. Premi per fissarla.',
  indicator: '<span class="nu-runner" aria-hidden="true"></span>',
  css: [
    raised,
    marker,
    label,
    '& .nu-runner{transition:transform var(--nu-glide) cubic-bezier(.22,.85,.23,1.055);}',
    '& .nu-runner:before{content:"";position:absolute;inset:1px 2px;border-radius:999px;background:linear-gradient(150deg,#39393b 2%,#252527 90%);box-shadow:inset 0 1px 1px #ffffff25,inset 0 0 0 1px #ffffff0a,0 2px 3px #0006,2px 5px 9px #0004;transition:transform .23s var(--nu-ease),box-shadow .3s;}',
    '& .nu-links:active .nu-runner:before{transform:scale(.966);box-shadow:inset 0 1px 3px var(--nu-shadow),0 1px 2px #ffffff12;}',
    '& .nu-links:after{content:"";position:absolute;inset-inline-start:0;width:calc(100% / var(--nu-count));height:3px;bottom:clamp(5px,1.22cqi,8px);pointer-events:none;background:var(--nu-accent);border-radius:99px;clip-path:inset(0 calc(50% - var(--nu-mark) / 2) round 999px);transform:translateX(calc(100% * var(--nu-index) * var(--nu-dir,1)));transition:transform calc(var(--nu-glide)*1.12) cubic-bezier(.27,.96,.26,1.12);}',
    '& a>span{translate:0 -1px;}'
  ]
});
const underline = bar({
  id: 'magnetic-underline',
  name: 'Magnetic Underline',
  tip: 'Sposta il puntatore lungo una voce. La linea si avvicina al cursore e si riallinea alla selezione quando esci.',
  indicator: '<span class="nu-runner" aria-hidden="true"><i><span class="nu-stroke"></span></i></span>',
  css: [
    label,
    marker,
    '& nav{border-radius:0;background:transparent;box-shadow:inset 0 -1px #ffffff32;} & .nu-sign{border-color:transparent;}',
    '& .nu-runner{transition:transform var(--nu-follow) cubic-bezier(.18,.88,.26,1.05);}',
    '& .nu-runner i{position:absolute;left:0;bottom:calc(0px - var(--nu-pad) - 1px);width:100%;height:4px;transform:translateX(var(--nu-shift,0%));transition:transform calc(var(--nu-follow)*.67) cubic-bezier(.25,.78,.3,1.03);}',
    '& .nu-stroke{display:block;width:60%;height:100%;margin:auto;border-radius:9px;background:var(--nu-accent);box-shadow:0 1px 2px color-mix(in srgb,var(--nu-accent) 19%,transparent);transition:width var(--nu-follow) var(--nu-ease);}',
    '& .nu-links:active .nu-stroke{width:50%;}',
    '@media(prefers-reduced-motion:reduce){& .nu-runner i{transform:none;}}'
  ],
  init: magnet
});
const fluid = bar({
  id: 'liquid-navigation',
  name: 'Liquid Navigation',
  tip: 'Scorri lungo la barra. Un bordo segue il puntatore, l’altro lo rincorre. Cambia direzione o fermati per farli ricongiungere.',
  indicator: '<span class="nu-fluid" aria-hidden="true"></span>',
  css: [
    well,
    '& .nu-fluid{position:absolute;inset:0;display:grid;grid-template-columns:repeat(var(--nu-count),minmax(0,1fr));pointer-events:none;z-index:1;background:linear-gradient(180deg,#fff4,transparent 34%,transparent 68%,#0000000c) var(--nu-accent);color:var(--nu-ink);clip-path:inset(4% 77% 4% 2% round 999px);}',
    '& .nu-fluid:empty{display:none;} & .nu-fluid>span{display:grid;place-items:center;white-space:nowrap;}',
    '& a:active{scale:1;} & a:focus-visible{z-index:auto;outline:none;} & a:focus-visible:after{content:"";position:absolute;inset:0;z-index:2;border-radius:inherit;outline:2px solid var(--nu-text);pointer-events:none;}',
    '@media(forced-colors:active){& .nu-fluid{display:none;}}'
  ],
  init: liquid
});
const expand = bar({
  id: 'expandable-navigation',
  name: 'Expandable Navigation',
  tip: 'Passa da un’icona all’altra. Il nome appare nello spazio lasciato dalla voce precedente. Prova anche le frecce della tastiera.',
  face: 'expand',
  css: [
    raised,
    '& nav{border-radius:clamp(15px,4cqi,23px);} & .nu-sign{border:0;}',
    '& .nu-links{gap:clamp(2px,1.3cqi,7px);}',
    '& a{display:flex;align-items:center;justify-content:center;overflow:hidden;flex:1 1 0;border-radius:clamp(10px,2.7cqi,16px);transition:flex-grow var(--nu-expand) cubic-bezier(.23,.89,.24,1),background-color calc(var(--nu-expand)*.6),color calc(var(--nu-expand)*.58),box-shadow calc(var(--nu-expand)*.6),scale .18s;}',
    '& a[data-lit]{flex-grow:1.95;color:#fff;background:#323235;box-shadow:inset 0 0 0 1px #ffffff18,0 2px 5px #0004;}',
    '& a[data-lit]:focus-visible{outline:2px solid white;outline-offset:-4px;}',
    '& .nu-group{display:flex;align-items:center;justify-content:center;min-width:0;}',
    '& .nu-group svg{width:clamp(17px,4.75cqi,24px);height:auto;flex:none;transition:color calc(var(--nu-expand)*.6),transform var(--nu-expand) cubic-bezier(.23,.91,.29,1.15);}',
    '& a[data-lit] svg{color:var(--nu-on-dark);transform:scale(1.05);}',
    '& .nu-reveal{display:grid;grid-template-columns:0fr;opacity:0;overflow:hidden;transform:translateX(-4px);transition:opacity calc(var(--nu-expand)*.26),grid-template-columns var(--nu-expand) cubic-bezier(.23,.89,.24,1),transform var(--nu-expand) var(--nu-ease);}',
    '& .nu-reveal>span{min-width:0;overflow:hidden;text-indent:clamp(5px,1.8cqi,10px);}',
    '& a[data-lit] .nu-reveal{grid-template-columns:1fr;opacity:1;transform:none;transition-delay:var(--nu-delay),0s,0s;}',
    '@container(max-width:385px){& a[data-lit]{flex-grow:2.28;}}'
  ]
});
const floatingDock = bar({
  id: 'floating-dock',
  name: 'Floating Dock',
  tip: 'Passa sulle icone o scorri con il dito. Si sollevano in base alla distanza e rientrano gradualmente quando ti allontani.',
  face: 'dock',
  css: [
    well,
    '& nav{border-radius:clamp(12px,4cqi,24px);padding:clamp(3px,.94cqi,6px) clamp(5px,2.2cqi,14px);}',
    '& .nu-links{--nu-count:6;align-items:center;}',
    '& a{border-radius:13px;height:clamp(44px,10.8cqi,61px);}',
    '& .nu-tile{--nu-s:var(--nu-near,0);display:grid;place-items:center;width:clamp(31px,10.4cqi,57px);aspect-ratio:1;border-radius:clamp(8px,2.8cqi,15px);background:linear-gradient(150deg,#303032 0%,#1e1e20 88%);color:var(--nu-text);box-shadow:inset 0 0 0 1px #ffffff14,inset 0 1px 1px #ffffff17,0 2px 4px #0007;transform:translateY(calc(-1 * var(--nu-lift) * var(--nu-s))) scale(calc(1 + .01 * var(--nu-zoom) * var(--nu-s)));transition:color calc(var(--nu-settle)*.74),box-shadow var(--nu-settle);pointer-events:none;}',
    '& .nu-tile svg{width:47%;height:auto;transition:transform .19s var(--nu-ease);}',
    '& a{--nu-tile-ink:var(--nu-on-dark);} & a:nth-of-type(even){--nu-tile-ink:#a2abff;}',
    '@supports(color:oklch(from red l c h)){& a:nth-of-type(even){--nu-tile-ink:oklch(from var(--nu-on-dark) max(l,.77) min(c,.13) calc(h - 119));}}',
    '& .nu-links:not([data-preview]) a[aria-current] .nu-tile, & [data-preview] a[data-lit] .nu-tile{color:var(--nu-tile-ink);} & a[data-lit]{z-index:2;}',
    '& [data-preview] a[data-lit] .nu-tile{box-shadow:inset 0 0 0 1px #ffffff26,inset 0 1px 1px #ffffff21,0 7px 12px -2px #000b;}',
    '& a:active{scale:1;} & a:active svg{transform:scale(.89);}',
    '& .nu-hint{position:absolute;left:50%;bottom:calc(100% + var(--nu-lift) + 10px);display:block;white-space:nowrap;opacity:0;transform-origin:center bottom;transform:translate(-50%,6px) scale(.9);pointer-events:none;padding:.46em .83em .51em;font-size:clamp(10px,2.5cqi,12px);border-radius:20px;letter-spacing:0;background:#252527;color:#fff;box-shadow:inset 0 0 0 1px #ffffff1a,0 3px 8px #0005;transition:transform calc(var(--nu-settle)*.75) var(--nu-ease),opacity calc(var(--nu-settle)*.55);}',
    '& [data-preview] a[data-lit] .nu-hint{opacity:1;transform:translate(-50%,0) scale(1);transition:transform var(--nu-settle) var(--nu-ease) .04s,opacity calc(var(--nu-settle)*.55) .04s;}',
    '@media(prefers-reduced-motion:reduce){& .nu-tile{transform:none;}}'
  ],
  init: dock
});
export default [pill, underline, fluid, expand, floatingDock];
