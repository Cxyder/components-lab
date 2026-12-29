import { define, button } from '../component.mjs';
import { icon } from '../icons.mjs';
const action = (options) => define({ group: 'Azioni', ...options });

export default [
  action({
    id: 'like-burst',
    name: 'Like Burst',
    theme: 'line',
    tip: 'Premi il cuore. Il conteggio sale di uno e torna al valore iniziale al secondo tocco.',
    markup: button(
      '<i>' + icon('heart') + '</i><span aria-live="polite">128</span>',
      'aria-label="Like" aria-pressed="false"'
    ),
    css: [
      '& .nu-key{min-width:122px;}',
      '& .nu-key i{position:relative;}',
      '& span{display:inline-block;}',
      '& .nu-key[aria-pressed=true] .nu-heart{fill:var(--nu-accent);color:var(--nu-accent);animation:NU_pop .55s both;}',
      '& .nu-key[aria-pressed=true] span{animation:NU_count .41s var(--nu-ease);}',
      '& .nu-key i b{pointer-events:none;position:absolute;inset:0;display:grid;place-items:center;animation:NU_fly .87s var(--nu-ease) both;}',
      '& .nu-key i b .nu-icon{animation:none;width:9px;height:9px;}',
      '@keyframes NU_pop{0%{scale:1}26%{scale:.62}54%{scale:1.55;rotate:-13deg}100%{scale:1;rotate:0deg}}',
      '@keyframes NU_count{from{transform:translateY(35%);opacity:.2;}}',
      '@keyframes NU_fly{0%{opacity:0;scale:.16;}26%{opacity:1;}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--angle));scale:1;}}'
    ].join('\n'),
    init: function like(root) {
      const key = root.querySelector('button'),
        holder = key.querySelector('i'),
        count = key.querySelector('span');
      key.addEventListener('click', () => {
        const liked = key.getAttribute('aria-pressed') !== 'true';
        key.setAttribute('aria-pressed', String(liked));
        count.textContent = String(Number(count.textContent) + (liked ? 1 : -1));
        if (!liked || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        for (let i = 0; i < 11; i++) {
          const dot = document.createElement('b');
          const theta = (i / 11) * Math.PI * 2;
          const length = 32 + ((i * 17) % 19);
          dot.style.setProperty('--x', Math.cos(theta) * length + 'px');
          dot.style.setProperty('--y', Math.sin(theta) * length - 13 + 'px');
          dot.style.setProperty('--angle', Math.round(Math.cos(theta) * 57) + 'deg');
          dot.style.animationDelay = (i % 4) * 32 + 'ms';
          dot.append(holder.querySelector('svg').cloneNode(true));
          holder.append(dot);
          setTimeout(() => dot.remove(), 1050);
        }
      });
    }
  }),
  action({
    id: 'add-to-cart',
    name: 'Add to Cart',
    theme: 'line',
    tip: 'Il carrello entra da sinistra, raccoglie il pacchetto ed esce dalla parte opposta.',
    markup: button('<span aria-live="polite">Add</span><i>' + icon('cart') + '<b></b></i>'),
    css: [
      '& .nu-key{overflow:hidden;}',
      '& i{position:absolute;transform:translateX(-84px);}',
      '& .nu-cart{width:39px;height:30px;}',
      '& b{position:absolute;inset:9px 11px auto 15px;height:8px;opacity:0;background:var(--nu-accent);border-radius:1px;}',
      '&[data-cart] i{animation:NU_roll 1.52s cubic-bezier(.27,.75,.22,1);}',
      '&[data-cart] b{animation:NU_drop .5s .44s both;}',
      '&[data-cart] span{animation:NU_label 1.65s both;}',
      '@keyframes NU_roll{0%{transform:translateX(-84px) rotate(-8deg);}32%,67%{transform:translateX(0);}100%{transform:translateX(92px) rotate(-6deg);}}',
      '@keyframes NU_drop{0%{opacity:0;transform:translateY(-28px);}36%{opacity:1;}72%{transform:translateY(1px);}100%{opacity:1;transform:none;}}',
      '@keyframes NU_label{14%,74%{opacity:0;transform:translateY(5px);}100%{opacity:1;transform:none;color:var(--nu-accent);}}'
    ].join('\n'),
    init: function cart(root) {
      const label = root.querySelector('span');
      root.querySelector('button').addEventListener('click', () => {
        if (root.hasAttribute('data-cart')) return;
        root.setAttribute('data-cart', '');
        setTimeout(() => {
          label.textContent = 'Added';
        }, 930);
        setTimeout(() => {
          root.removeAttribute('data-cart');
          label.textContent = 'Add';
        }, 2580);
      });
    }
  }),
  action({
    id: 'send',
    name: 'Send',
    tip: 'Premi per vedere partire l’aeroplano. La demo non invia messaggi.',
    markup: button('<span aria-live="polite">Send</span>' + icon('send', true)),
    css: [
      '& .nu-key{width:132px;}',
      '& .nu-send{width:22px;height:22px;transform-origin:70% 50%;}',
      '&[data-flight] .nu-send{animation:NU_depart 1.03s ease-in both;}',
      '&[data-flight] span{animation:NU_sent .66s var(--nu-ease) both;}',
      '@keyframes NU_depart{18%{transform:translate(-5px,2px) rotate(-18deg);color:#c3300c;}58%{transform:translate(24px,-17px) rotate(-31deg);opacity:1;}100%{transform:translate(61px,-56px) rotate(-50deg);opacity:0;}}',
      '@keyframes NU_sent{22%,42%{opacity:0;}100%{transform:translateX(15px);opacity:1;}}'
    ].join('\n'),
    init: function airplane(root) {
      const text = root.querySelector('span');
      root.querySelector('button').addEventListener('click', () => {
        if (root.hasAttribute('data-flight')) return;
        root.setAttribute('data-flight', '');
        setTimeout(() => {
          text.textContent = 'Sent!';
        }, 230);
        setTimeout(() => {
          text.textContent = 'Send';
          root.removeAttribute('data-flight');
        }, 1900);
      });
    }
  }),
  action({
    id: 'delete',
    name: 'Delete',
    theme: 'line',
    tip: 'Il coperchio si solleva e le lettere cadono nel cestino in sequenza. Non viene eliminato nulla.',
    markup: button(
      '<i>' + icon('bin') + icon('lid') + '</i><span>Delete</span>',
      'aria-label="Delete"'
    ),
    css: [
      '& .nu-key {min-width:140px;gap:12px;}',
      '& i{position:relative;display:grid;}',
      '& .nu-icon{width:23px;height:23px;grid-area:1/1;z-index:2;}',
      '& .nu-lid{transform-origin:17% 20%;}',
      '& span{display:flex;}',
      '& b{font-weight:inherit;display:inline-block;}',
      '&[data-remove] .nu-lid{animation:NU_lid 1.65s var(--nu-ease) both;}',
      '&[data-remove] b{animation:NU_throw .64s var(--nu-ease) var(--wait) both;}',
      '&[data-remove] .nu-bin{animation:NU_bin 1.68s both;}',
      '@keyframes NU_lid{13%,75%{transform:translateY(-2px) rotate(-57deg);}95%{transform:rotate(5deg);}}',
      '@keyframes NU_bin{75%,96%{transform:rotate(0deg);}83%{transform:rotate(-8deg);}89%{transform:rotate(5deg);}}',
      '@keyframes NU_throw{0%{opacity:1;}43%{translate:calc(var(--dx) * .46) -18px;rotate:-30deg;color:var(--nu-accent);scale:.8;}86%{opacity:1;}100%{translate:var(--dx) 1px;rotate:-95deg;scale:.2;opacity:0;}}'
    ].join('\n'),
    init: function removeLabel(root) {
      const key = root.querySelector('button'),
        text = key.querySelector('span');
      const label = text.textContent;
      key.addEventListener('click', () => {
        if (root.hasAttribute('data-remove')) return;
        const bin = key.querySelector('i').getBoundingClientRect();
        text.replaceChildren();
        Array.from(label).forEach((glyph, i) => {
          const letter = document.createElement('b');
          letter.textContent = glyph;
          letter.style.setProperty('--wait', 136 + i * 99 + 'ms');
          text.append(letter);
        });
        const rects = Array.from(text.children, (x) => x.getBoundingClientRect());
        rects.forEach((rect, i) =>
          text.children[i].style.setProperty(
            '--dx',
            bin.x + bin.width / 2 - rect.x - rect.width / 2 + 'px'
          )
        );
        root.setAttribute('data-remove', '');
        setTimeout(() => {
          root.removeAttribute('data-remove');
          text.textContent = label;
        }, 1850);
      });
    }
  }),
  action({
    id: 'bell-ring',
    name: 'Bell Ring',
    tip: 'Premi per far oscillare la campana e mostrare il contatore. Premi ancora per azzerarlo.',
    markup: button(
      icon('bell', true) + 'Notify<b>3</b>',
      'aria-pressed="false" aria-label="Notifications"'
    ),
    css: [
      '& .nu-bell{transform-origin:center 9%;width:21px;height:21px;}',
      '& b{display:grid;place-items:center;height:23px;width:23px;border:2px solid #131314;border-radius:50%;background:var(--nu-accent);color:#131314;font-size:12px;position:absolute;right:-2px;top:-7px;transform:scale(0);transition:transform .28s;}',
      '& [aria-pressed="true"] b{transform:scale(1);transition:.39s .26s cubic-bezier(.19,1.94,.39,1);}',
      '& [aria-pressed="true"] .nu-bell{animation:NU_bell .85s both;}',
      '@keyframes NU_bell{10%,30%{rotate:-30deg;}20%,40%{rotate:28deg;}55%{rotate:-17deg;}70%{rotate:9deg;}83%{rotate:-3deg;}100%{rotate:0deg;}}'
    ].join('\n'),
    init: function notification(root) {
      const key = root.querySelector('button');
      key.addEventListener('click', () => {
        const on = key.getAttribute('aria-pressed') !== 'true';
        key.setAttribute('aria-pressed', String(on));
        key.setAttribute('aria-label', on ? '3 notifications' : 'Notifications');
      });
    }
  }),
  action({
    id: 'confetti',
    name: 'Confetti',
    theme: 'line',
    tip: 'Premi per lanciare i coriandoli. Ogni frammento ha una traiettoria e una rotazione proprie.',
    markup: button('<span aria-live="polite">Claim</span>'),
    css: [
      '& i{pointer-events:none;position:absolute;top:2px;left:50%;width:5px;height:8px;border-radius:1px;background:var(--nu-accent);animation:NU_launch var(--time) linear both;}',
      '& i:nth-child(3n){background:#ffc1a8;border-radius:50%;width:6px;height:6px;}',
      '& i:nth-child(3n+1){background:var(--nu-light);}',
      '&[data-party] span {animation:NU_yay .42s var(--nu-ease);}',
      '@keyframes NU_launch{0%{transform:translate(0,0) scale(.25);opacity:1;animation-timing-function:cubic-bezier(.05,.67,.46,1);}44%{transform:translate(calc(var(--dx) * .68),var(--h)) rotate(190deg);animation-timing-function:cubic-bezier(.35,.03,.87,.58);}68%{opacity:1;}100%{transform:translate(var(--dx),24px) rotate(485deg) rotateY(290deg);opacity:0;}}',
      '@keyframes NU_yay{from{opacity:0;scale:.44;}65%{scale:1.32;}to{opacity:1;scale:1;}}'
    ].join('\n'),
    init: function celebrate(root) {
      const key = root.querySelector('button'),
        label = key.querySelector('span');
      key.addEventListener('click', () => {
        if (root.hasAttribute('data-party')) return;
        root.setAttribute('data-party', '');
        label.textContent = 'Yay!';
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const pieces = document.createDocumentFragment();
          for (let n = 0; n < 27; n++) {
            const piece = document.createElement('i');
            piece.style.setProperty('--dx', Math.round(Math.random() * 156 - 78) + 'px');
            piece.style.setProperty('--h', Math.round(-65 + Math.random() * 39) + 'px');
            piece.style.setProperty('--time', Math.round(880 + Math.random() * 590) + 'ms');
            pieces.append(piece);
          }
          key.append(pieces);
        }
        setTimeout(() => {
          key.querySelectorAll('i').forEach((el) => el.remove());
          label.textContent = 'Claim';
          root.removeAttribute('data-party');
        }, 1700);
      });
    }
  })
];
