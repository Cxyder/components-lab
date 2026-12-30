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
      '& .nu-key[aria-pressed=true] i>.nu-heart{fill:var(--nu-accent);color:var(--nu-on-dark);animation:NU_pop .55s both;}',
      '& .nu-key[aria-pressed=true] span{animation:NU_count .41s var(--nu-ease);}',
      '& .nu-key i b{pointer-events:none;position:absolute;inset:0;display:grid;place-items:center;animation:NU_fly .87s var(--nu-ease) both;}',
      '& .nu-key i b .nu-icon{animation:none;width:9px;height:9px;fill:currentColor;color:var(--nu-accent);}',
      '& .nu-key i b:nth-child(3n){color:var(--nu-light);transform-origin:45% 45%;}',
      '& .nu-key i b:nth-child(3n) svg{color:inherit;width:6px;height:6px;}',
      '@keyframes NU_pop{0%{scale:1}26%{scale:.62}54%{scale:1.55;rotate:-13deg}100%{scale:1;rotate:0deg}}',
      '@keyframes NU_count{from{transform:translateY(35%);opacity:.2;}}',
      '@keyframes NU_fly{0%{opacity:0;scale:.16;}22%,52%{opacity:1;}70%{transform:translate(calc(var(--x)*.95),calc(var(--y) - 5px)) rotate(var(--angle));scale:1;}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--angle));scale:.75;}}'
    ].join('\n'),
    init: function like(root) {
      const key = root.querySelector('button'),
        holder = key.querySelector('i'),
        count = key.querySelector('span');
      const heart = holder.querySelector('svg');
      let cleanup;
      key.addEventListener('click', () => {
        const liked = key.getAttribute('aria-pressed') !== 'true';
        key.setAttribute('aria-pressed', String(liked));
        count.textContent = String(Number(count.textContent) + (liked ? 1 : -1));
        clearTimeout(cleanup);
        holder.replaceChildren(heart);
        if (!liked || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const burst = document.createDocumentFragment();
        const distance = Number(root.dataset.radius);
        for (let i = 0; i < 11; i++) {
          const dot = document.createElement('b');
          const theta = (i / 11) * Math.PI * 2;
          const length = distance * (0.76 + ((i * 17) % 19) / 36);
          dot.style.setProperty('--x', Math.cos(theta) * length + 'px');
          dot.style.setProperty('--y', Math.sin(theta) * length - 13 + 'px');
          dot.style.setProperty('--angle', Math.round(Math.cos(theta) * 57) + 'deg');
          dot.style.animationDelay = (i % 4) * 32 + 'ms';
          dot.append(heart.cloneNode(true));
          burst.append(dot);
        }
        holder.append(burst);
        cleanup = setTimeout(() => holder.replaceChildren(heart), 1050);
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
      '& b{position:absolute;inset:9px 11px auto 15px;height:8px;opacity:0;background:linear-gradient(90deg,var(--nu-accent) 42%,color-mix(in srgb,var(--nu-accent) 30%,white) 42% 57%,var(--nu-accent) 57%);border-radius:1px;}',
      '&[data-cart] i{animation:NU_roll 1.5s cubic-bezier(.23,.71,.22,1);}',
      '&[data-cart] b{animation:NU_drop .56s .34s both;}',
      '&[data-cart] span{animation:NU_label 1.54s both;}',
      '@keyframes NU_roll{0%,3%{transform:translateX(-84px) rotate(-8deg);}30%{transform:translateX(3px) rotate(4deg);}39%,46%{transform:translateX(0);}51%{transform:translateY(2px) scaleY(.95);}60%{transform:translateX(-2px);animation-timing-function:cubic-bezier(.5,0,.62,.9);}92%,100%{transform:translateX(92px) rotate(-7deg);}}',
      '@keyframes NU_drop{0%{opacity:0;transform:translateY(-31px) rotate(-25deg);}36%{opacity:1;}68%{transform:translateY(2px) scaleY(.84);}85%{transform:translateY(-2px) scaleY(1.13);}100%{opacity:1;transform:none;}}',
      '@keyframes NU_label{13%{opacity:0;transform:translateY(-8px);}72%{opacity:0;transform:translateY(7px);}100%{opacity:1;transform:none;color:var(--nu-on-dark);}}'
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
      '& .nu-key:after{content:"";position:absolute;right:26px;top:50%;height:1px;width:40px;transform-origin:right;opacity:0;background:linear-gradient(90deg,transparent,var(--nu-accent));pointer-events:none;}',
      '&[data-flight] .nu-key:after{animation:NU_trail .83s linear both;}',
      '@keyframes NU_trail{18%{opacity:0;transform:translate(-5px,4px) rotate(-26deg) scaleX(.05);}49%{opacity:.74;transform:translate(15px,-11px) rotate(-32deg) scaleX(.58);}100%{opacity:0;transform:translate(59px,-56px) rotate(-49deg) scaleX(.1);}}',
      '&[data-flight] .nu-send{animation:NU_depart .94s cubic-bezier(.26,.12,.43,.98) both;}',
      '&[data-flight] span{animation:NU_sent .66s var(--nu-ease) both;}',
      '@keyframes NU_depart{18%{transform:translate(-5px,2px) rotate(-18deg);color:var(--nu-on-light);}58%{transform:translate(24px,-17px) rotate(-31deg);opacity:1;}100%{transform:translate(61px,-56px) rotate(-50deg);opacity:0;}}',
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
      '@keyframes NU_throw{0%{opacity:1;}42%{translate:calc(var(--dx) * .52) -22px;rotate:-29deg;color:var(--nu-accent);scale:.76;animation-timing-function:cubic-bezier(.52,.01,.8,.55);}76%{translate:calc(var(--dx) * .96) -12px;opacity:1;}100%{translate:var(--dx) 1px;rotate:-95deg;scale:.2;opacity:0;}}'
    ].join('\n'),
    init: function removeLabel(root) {
      const key = root.querySelector('button'),
        text = key.querySelector('span');
      const label = text.textContent;
      text.replaceChildren();
      Array.from(label).forEach((glyph, i) => {
        const letter = document.createElement('b');
        letter.textContent = glyph;
        letter.style.setProperty('--wait', 136 + i * 99 + 'ms');
        text.append(letter);
      });
      key.addEventListener('click', () => {
        if (root.hasAttribute('data-remove')) return;
        // Offset positions stay in local CSS pixels, even in a scaled preview.
        const bin = key.querySelector('i');
        const center = bin.offsetLeft + bin.offsetWidth / 2;
        const rects = Array.from(text.children, (x) => x.offsetLeft + x.offsetWidth / 2);
        rects.forEach((rect, i) => text.children[i].style.setProperty('--dx', center - rect + 'px'));
        root.setAttribute('data-remove', '');
        setTimeout(() => {
          root.removeAttribute('data-remove');
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
            text.animate(
              [
                { opacity: 0, transform: 'translateY(4px)' },
                { opacity: 1, transform: 'none' }
              ],
              { duration: 245, easing: 'ease-out' }
            );
        }, 1770);
      });
    }
  }),
  action({
    id: 'bell-ring',
    name: 'Bell Ring',
    tip: 'Premi per far oscillare la campana e mostrare il contatore. Premi ancora per azzerarlo.',
    markup: button(
      '<i>' + icon('bell', true) + '<em></em></i>Notify<b>3</b>',
      'aria-pressed="false" aria-label="Notifications"'
    ),
    css: [
      '& i{position:relative;}',
      '& .nu-bell{transform-origin:center 9%;width:21px;height:21px;}',
      '& em{position:absolute;inset:-1px -2px 6px;border:1.75px solid var(--nu-accent);border-block-color:transparent;border-radius:50%;opacity:0;}',
      '& [aria-pressed=true] em{animation:NU_chime .43s .09s ease-out 2;}',
      '@keyframes NU_chime{0%{transform:scale(.75);opacity:0;}36%{opacity:1;}100%{transform:scale(1.34);opacity:0;}}',
      '& b{display:grid;place-items:center;height:23px;width:23px;border:2px solid #131314;border-radius:50%;background:var(--nu-accent);color:var(--nu-ink);font-size:12px;position:absolute;right:-2px;top:-7px;transform:scale(0);transition:transform .28s;}',
      '& [aria-pressed="true"] b{transform:scale(1);transition:.39s .26s cubic-bezier(.19,1.94,.39,1);}',
      '& [aria-pressed="true"] .nu-bell{animation:NU_bell var(--nu-swing) ease-in-out both;}',
      '@keyframes NU_bell{11%{rotate:-31deg;}23%{rotate:28deg;}36%{rotate:-23deg;}49%{rotate:17deg;}62%{rotate:-11deg;}75%{rotate:6deg;}88%{rotate:-2deg;}100%{rotate:0deg;}}'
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
      '& i:nth-child(3n){background:color-mix(in srgb,var(--nu-accent) 42%,white);border-radius:50%;width:6px;height:6px;}',
      '& i:nth-child(3n+1){background:var(--nu-light);}',
      '&[data-party] span {animation:NU_yay .42s var(--nu-ease);}',
      '@keyframes NU_launch{0%{transform:translate(0,0) scale(.25);opacity:1;animation-timing-function:cubic-bezier(.05,.67,.46,1);}44%{transform:translate(calc(var(--dx) * .68),var(--h)) rotate(190deg);animation-timing-function:cubic-bezier(.35,.03,.87,.58);}68%{opacity:1;}100%{transform:translate(var(--dx),24px) rotate(var(--spin)) rotateY(290deg);opacity:0;}}',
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
          const total = Number(root.dataset.pieces);
          const height = Number(root.dataset.height);
          for (let n = 0; n < total; n++) {
            const piece = document.createElement('i');
            // Spread the particles across the fan before jittering each path.
            const side = ((n + Math.random()) / total) * 2 - 1;
            piece.style.setProperty('--dx', Math.round(side * 84) + 'px');
            piece.style.setProperty(
              '--h',
              Math.round(-height * (0.7 + Math.random() * 0.3 - 0.29 * side * side)) + 'px'
            );
            piece.style.setProperty(
              '--spin',
              Math.round((n % 2 ? 1 : -1) * (320 + Math.random() * 490)) + 'deg'
            );
            piece.style.animationDelay = (n % 5) * 13 + 'ms';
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
