import { study, panel, sr, symbol, line } from './factory.mjs';
import { icon } from '../icons.mjs';

export const skeleton = study({
  id: 'skeleton-handoff',
  name: 'Skeleton Handoff',
  tip: 'Premi la scheda per ricaricarla. Il segnaposto segue le dimensioni di ogni elemento, dal titolo al grafico.',
  markup:
    '<button type="button" aria-label="Reload weekly report"><span class="nu-id"><i>AP</i><span>Atelier Press<small>Weekly report</small></span>' +
    symbol(line('M4 10a8 8 0 0 1 14.6-2.8L21 10m0-6v6h-6M20 14A8 8 0 0 1 5 17l-2-3m0 6v-6h6')) +
    '</span>' +
    '<span class="nu-read">Visitors<b>1,842</b></span><svg class="nu-chart" viewBox="0 0 232 58" width="232" height="58" aria-hidden="true"><path stroke="#fff1" d="M0 10H232M0 30H232M0 50H232"/><path fill="currentColor" opacity=".14" d="M0 49Q19 37 40 39C65 42 74 13 99 19S120 33 151 23 173 24 198 16Q210 10 227 7V58H0Z"/><path stroke-width="2.2" fill="none" stroke="currentColor" d="M0 49Q19 37 40 39C65 42 74 13 99 19S120 33 151 23 173 24 198 16Q210 10 227 7"/><circle cx="227" cy="7" r="3" fill="currentColor"/></svg>' +
    '<span class="nu-mask" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span></button><span class="nu-sr" role="status"></span>',
  css: [
    panel,
    sr,
    '&{padding:0;} & button{width:100%;display:grid;gap:14px;padding:15px;position:relative;text-align:left;border-radius:inherit;overflow:hidden;}',
    '& .nu-id{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:650;} & .nu-id i{display:grid;place-items:center;background:var(--nu-accent);color:var(--nu-ink);height:36px;width:36px;border-radius:50%;font:700 12px/1 system-ui,sans-serif;}',
    '& .nu-id svg{width:16px;margin-left:auto;color:#b9b9be;transition:rotate .44s var(--nu-ease);} & button:hover svg:not(.nu-chart){rotate:40deg;}',
    '& .nu-read{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#ceced1;} & b{font-size:17px;color:var(--nu-light);}',
    '& .nu-chart{display:block;width:100%;height:58px;color:var(--nu-on-dark);border-radius:8px;overflow:hidden;}',
    '& .nu-mask{position:absolute;inset:0;pointer-events:none;opacity:0;} & button>*{transition:opacity var(--nu-dissolve) ease;} & [aria-busy=true]>*{opacity:0;transition-duration:.13s;} & [aria-busy=true] .nu-mask{opacity:1;}',
    '& .nu-mask i{position:absolute;border-radius:5px;background:#ffffff14;overflow:hidden;}',
    '& .nu-mask i:nth-child(1){inset:15px auto auto 15px;width:36px;height:36px;border-radius:50%;} & .nu-mask i:nth-child(2){inset:20px auto auto 61px;width:36%;height:11px;} & .nu-mask i:nth-child(3){inset:37px auto auto 61px;width:27%;height:9px;}',
    '& .nu-mask i:nth-child(4){inset:69px auto auto 15px;width:23%;height:12px;} & .nu-mask i:nth-child(5){inset:67px 15px auto auto;width:22%;height:16px;} & .nu-mask i:last-child{inset:auto 15px 15px;height:58px;border-radius:8px;}',
    '& .nu-mask i:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 15%,#ffffff15,transparent 75%);transform:translateX(-104%);}',
    '& [aria-busy=true] .nu-mask i:after{animation:NU_load .94s ease-in-out infinite;} @keyframes NU_load{to{transform:translateX(104%);}}'
  ],
  init: function skeleton(root) {
    const key = root.querySelector('button'),
      note = root.querySelector('[role=status]');
    key.addEventListener('click', () => {
      if (key.getAttribute('aria-busy') === 'true') return;
      key.setAttribute('aria-busy', 'true');
      note.textContent = 'Loading';
      // Replace the delay with the report's completion signal.
      setTimeout(() => {
        key.setAttribute('aria-busy', 'false');
        note.textContent = 'Report ready';
      }, Number(root.dataset.delay));
    });
  }
});

// All artwork is inline and independent of image and font services.
const album = (alt) =>
  '<svg viewBox="0 0 240 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
  (alt
    ? '<rect width="240" height="110" fill="#19242a"/><circle cx="142" cy="51" r="92" fill="#3c635e"/><circle cx="142" cy="51" r="52" fill="#92afa1"/><circle cx="142" cy="51" r="30" fill="#173737"/><circle cx="142" cy="51" r="7" fill="#e1dec9"/>'
    : '<rect width="240" height="110" fill="currentColor"/><circle cx="139" cy="49" r="51" fill="#ffe5c7"/><path d="M0 20C96 29 120 106 240 26V110H0" fill="#71393e"/><path d="M0 43C105 29 114 155 240 51V110H0" fill="#351d32"/><path d="M0 54Q73 43 118 92T240 73V110H0" fill="#181821"/>') +
  '</svg>';
export const shared = study({
  id: 'shared-card',
  name: 'Shared Element',
  tip: 'Scegli una copertina per aprirla. Immagine e titolo raggiungono il dettaglio senza sparire. Premi di nuovo per tornare alla lista.',
  markup: [
    ['Solar Drift', 'Electronic', 'Nova · 04:32'],
    ['Quiet Orbit', 'Ambient', 'Aeon · 03:16']
  ]
    .map(
      ([title, type, line], i) =>
        '<button type="button" aria-expanded="false"><span class="nu-cover">' +
        album(i) +
        '</span><span class="nu-title"><small>' +
        type +
        '</small><b>' +
        title +
        '</b></span><span class="nu-detail">' +
        line +
        '</span><i aria-hidden="true">' +
        icon('close') +
        '</i></button>'
    )
    .join(''),
  css: [
    panel,
    '&{height:198px;padding:0;overflow:hidden;}',
    '& button{position:absolute;inset:12px 12px auto;height:81px;display:block;text-align:left;border-radius:11px;background:#ffffff08;box-shadow:inset 0 0 0 1px #fff1;transition:top var(--nu-morph) var(--nu-ease),height var(--nu-morph) var(--nu-ease),opacity .24s,transform .28s;}',
    '& button+button{top:105px;} & button[inert]{opacity:0;transform:scale(.94);pointer-events:none;}',
    '& .nu-cover{position:absolute;top:8px;left:8px;display:block;width:65px;height:65px;overflow:hidden;border-radius:8px;transition:width var(--nu-morph) var(--nu-ease),height var(--nu-morph) var(--nu-ease);color:var(--nu-accent);}',
    '& .nu-cover svg{display:block;width:100%;height:100%;} & .nu-title{position:absolute;display:grid;gap:4px;left:86px;top:20px;transition:left var(--nu-morph) var(--nu-ease),top var(--nu-morph) var(--nu-ease);white-space:nowrap;}',
    '& b{font-size:15px;font-weight:640;letter-spacing:-.03em;} & small{text-transform:uppercase;font:550 9px ui-monospace,monospace;letter-spacing:.085em;}',
    '& i{position:absolute;display:grid;place-items:center;width:27px;height:27px;background:#101012aa;top:14px;right:14px;border:1px solid #fff4;border-radius:50%;opacity:0;transform:scale(.65);transition:opacity .15s,transform .25s;} & i svg{width:15px;}',
    '& .nu-detail{position:absolute;inset:auto auto 13px 15px;font-size:11px;color:#c3c2c7;opacity:0;transform:translateY(7px);transition:opacity .14s,transform .18s;}',
    '& [aria-expanded=true]{top:12px;height:174px;z-index:1;} & [aria-expanded=true] .nu-cover{width:calc(100% - 16px);height:84px;} & [aria-expanded=true] .nu-title{top:101px;left:15px;}',
    '& [aria-expanded=true] :is(i,.nu-detail){opacity:1;transform:none;transition-delay:calc(var(--nu-morph)*.48);}'
  ],
  init: function shared(root) {
    const cards = Array.from(root.querySelectorAll('button'));
    function show(card) {
      const value = card.getAttribute('aria-expanded') !== 'true';
      cards.forEach((b) => (b.inert = value && b !== card));
      card.setAttribute('aria-expanded', String(value));
      root.dispatchEvent(
        new CustomEvent('numen:detail', {
          bubbles: true,
          detail: { index: cards.indexOf(card), open: value }
        })
      );
    }
    for (const b of cards) b.addEventListener('click', () => show(b));
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const opened = cards.find((b) => b.getAttribute('aria-expanded') === 'true');
      if (opened) {
        e.preventDefault();
        show(opened);
      }
    });
  }
});

const mountain =
  '<svg viewBox="0 0 260 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="260" height="130" fill="#191922"/><circle cx="189" cy="46" r="41" fill="currentColor" opacity=".1"/><circle cx="189" cy="46" r="32" fill="currentColor" opacity=".16"/><circle cx="189" cy="46" r="22" fill="currentColor"/>' +
  '<path d="M0 73 42 36 83 75 119 41 143 66 199 91 260 55V130H0" fill="#464454"/><path d="M0 99 57 56 85 72 146 31 204 75 228 68 260 88V130H0" fill="#272731"/><path d="M0 71 87 109 155 76 211 93 260 74V130H0" fill="#151519"/><path d="M0 94 93 119 165 101 260 116V130H0" fill="#101013"/></svg>';
export const parallax = study({
  id: 'parallax-header',
  name: 'Parallax Header',
  gesture: 'wheel',
  tip: 'Scorri la scheda. Il paesaggio rallenta e il titolo si riduce fino a rimanere in testa alla pagina.',
  markup:
    '<section tabindex="0" aria-label="Midnight Alps trail"><header><i>' +
    mountain +
    '</i><b>Midnight Alps</b></header><div><strong>Ridgeline trail</strong><small>West ridge · Alpine loop</small><dl>' +
    [
      ['Elevation', '1,420 m'],
      ['Distance', '18.4 km'],
      ['High point', '2,410 m'],
      ['Duration', '6 h 20'],
      ['Trail', 'Loop']
    ]
      .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>')
      .join('') +
    '</dl></div></section>',
  css: [
    panel,
    '&{padding:0;background:#19191c;} & section{--nu-f:0;position:relative;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#555 transparent;border-radius:inherit;height:212px;}',
    '& header{position:sticky;top:0;z-index:1;height:110px;pointer-events:none;clip-path:inset(0 0 calc(70px*var(--nu-f)) 0);isolation:isolate;}',
    '& header:after{position:absolute;content:"";inset:0;background:linear-gradient(transparent,#101013 78%);opacity:calc(.48 + var(--nu-f)*.5);z-index:-1;}',
    '& header i{display:block;position:absolute;inset:-4px;z-index:-2;color:var(--nu-accent);transform:translateY(var(--nu-y,0px)) scale(calc(1 + .21 * var(--nu-f)));filter:blur(var(--nu-soft,0px));}',
    '& header svg{width:100%;height:100%;} & header b{position:absolute;inset:0 0 auto;display:block;font:690 20px/1.3 system-ui,sans-serif;text-align:center;letter-spacing:-.03em;transform:translateY(calc(68px - 61px*var(--nu-f))) scale(calc(1 - .27*var(--nu-f)));color:white;text-shadow:0 1px 5px #000;}',
    '& section>div{padding:14px;} & strong{font-size:15px;} & small{margin-top:3px;} & dl{margin:11px 0 0;display:grid;gap:5px;}',
    '& dl div{display:flex;align-items:center;justify-content:space-between;background:#232327;border-radius:8px;padding:10px;font-size:12px;color:#cccbd0;} & dd{margin:0;color:var(--nu-on-dark);font:550 11px/1.3 ui-monospace,monospace;}'
  ],
  init: function header(root) {
    const box = root.querySelector('section'),
      quiet = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function update() {
      frame = 0;
      const progress = Math.min(1, Math.max(0, box.scrollTop / 70));
      box.style.setProperty('--nu-f', progress);
      box.style.setProperty(
        '--nu-soft',
        quiet.matches ? '0px' : (Number(root.dataset.blur) * progress).toFixed(1) + 'px'
      );
      box.style.setProperty(
        '--nu-y',
        (-70 * progress * (quiet.matches ? 1 : Number(root.dataset.speed) / 100)).toFixed(2) + 'px'
      );
    }
    box.addEventListener(
      'scroll',
      () => {
        if (!frame) frame = requestAnimationFrame(update);
      },
      { passive: true }
    );
    const changes = new MutationObserver(update);
    changes.observe(root, { attributes: true, attributeFilter: ['data-speed', 'data-blur'] });
    update();
  }
});

export const accordion = study({
  id: 'accordion-reveal',
  name: 'Accordion Reveal',
  gesture: 'menu',
  tip: 'Apri una domanda e passa alla successiva. Il testo entra dopo l’apertura ed esce prima che la riga si chiuda.',
  markup: [
    ['What’s included?', 'One responsive layout and all source files.'],
    ['Can I customize it?', 'Edit the colors, shape and pace of each interaction.'],
    ['Does it work offline?', 'Yes. Each example includes its own styles and behavior.']
  ]
    .map(
      ([q, a]) =>
        '<div><button type="button" aria-expanded="false">' +
        q +
        symbol(line('M6 9l6 6 6-6')) +
        '</button><div class="nu-body" inert><div><p>' +
        a +
        '</p></div></div></div>'
    )
    .join(''),
  css: [
    '&{display:grid;width:min(264px,100%);place-items:stretch;gap:6px;min-width:0;}',
    '&>div{border-radius:12px;background:linear-gradient(160deg,#28282b,#1d1d1f);box-shadow:inset 0 0 0 1px #ffffff18;}',
    '& button{display:flex;justify-content:space-between;align-items:center;width:100%;height:44px;text-align:left;border-radius:12px;padding:0 14px;letter-spacing:-.01em;font-size:13px;outline-offset:1px;}',
    '& svg{width:16px;height:16px;color:#bbbcc2;transition:color .19s,transform var(--nu-open) var(--nu-ease);} & [aria-expanded=true] svg{transform:rotate(-180deg);color:var(--nu-on-dark);}',
    '& .nu-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows var(--nu-open) cubic-bezier(.27,.85,.25,1) calc(var(--nu-open)*.2);}',
    '& .nu-body>div{min-height:0;overflow:hidden;} & p{margin:0;padding:0 14px 14px;color:#c5c6cb;font:500 12px/1.55 system-ui,sans-serif;opacity:0;transform:translateY(-4px);transition:opacity calc(var(--nu-open)*.31),transform calc(var(--nu-open)*.43);}',
    '& [aria-expanded=true]+div{grid-template-rows:1fr;transition-delay:0s;} & [aria-expanded=true]+div p{opacity:1;transform:none;transition-delay:calc(var(--nu-open)*.36);transition-duration:calc(var(--nu-open)*.65);}'
  ],
  init: function accordion(root) {
    const list = Array.from(root.querySelectorAll('button')),
      prefix = 'nu-answers-' + Math.random().toString(36).slice(2);
    list.forEach((key, i) => {
      key.nextElementSibling.id = prefix + i;
      key.setAttribute('aria-controls', prefix + i);
      key.addEventListener('click', () => {
        const show = key.getAttribute('aria-expanded') === 'false';
        list.forEach((b) => {
          const open = show && b === key;
          b.setAttribute('aria-expanded', String(open));
          b.nextElementSibling.inert = !open;
        });
        root.dispatchEvent(
          new CustomEvent('numen:detail', { bubbles: true, detail: { index: i, open: show } })
        );
      });
    });
  }
});
