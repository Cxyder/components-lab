import { define, button } from '../component.mjs';
import { icon } from '../icons.mjs';

const morph = (options) =>
  define({ group: 'Trasformazione', theme: 'line', gesture: 'hover', ...options });

export default [
  morph({
    id: 'text-roll',
    name: 'Text Roll',
    tip: 'Le lettere scorrono una alla volta nel verso del movimento.',
    markup: button('Let’s go'),
    css: [
      '& .nu-key{gap:0;}',
      '& span{display:inline-grid;grid-auto-rows:1.32em;height:1.32em;overflow:hidden;white-space:pre;--nu-order:var(--nu-index);}',
      '&[data-reverse] span{--nu-order:var(--nu-other);} & i{font-style:normal;line-height:1.32;transition:transform var(--nu-roll) cubic-bezier(.27,.75,.22,1) calc(var(--nu-delay) * var(--nu-order));}',
      '& i+i{color:var(--nu-on-dark);}',
      '&[data-hot] i{transform:translateY(-100%);}'
    ].join('\n'),
    init: function letters(root) {
      const key = root.querySelector('button');
      const label = key.textContent;
      const letters = Array.from(label);
      key.addEventListener('pointerenter', (e) => {
        const box = key.getBoundingClientRect();
        root.toggleAttribute('data-reverse', e.clientX > box.left + box.width / 2);
      });
      key.setAttribute('aria-label', label);
      key.replaceChildren();
      letters.forEach((letter, index) => {
        const frame = document.createElement('span');
        frame.setAttribute('aria-hidden', 'true');
        frame.style.setProperty('--nu-index', index);
        frame.style.setProperty('--nu-other', letters.length - 1 - index);
        const glyph = document.createElement('i');
        glyph.textContent = letter;
        frame.append(glyph, glyph.cloneNode(true));
        key.append(frame);
      });
    }
  }),
  morph({
    id: 'arrow-slide',
    name: 'Arrow Slide',
    theme: 'light',
    tip: 'Segui la freccia mentre esce sul lato destro e torna da sinistra.',
    markup: button('<b>Next</b><span>' + icon('arrow') + icon('arrow') + '</span>'),
    css: [
      '& span{display:flex;align-items:center;overflow:hidden;width:21px;gap:7px;flex-direction:row-reverse;}',
      '& b{font-weight:inherit;transition:transform .34s var(--nu-ease);}',
      '&[data-hot] b{transform:translateX(2px);}',
      '& .nu-icon{width:21px;height:21px;transition:transform .41s cubic-bezier(.38,0,.13,1);}',
      '& .nu-icon+.nu-icon{color:var(--nu-on-light);transition-delay:25ms;}',
      '&[data-hot] .nu-icon{transform:translateX(28px);}'
    ].join('\n')
  }),
  morph({
    id: 'flip',
    name: 'Flip',
    gesture: 'click',
    theme: 'light',
    tip: 'Premi per girare il pulsante sul suo asse e mostrare il retro.',
    markup: button('<span>Buy</span><span>Thanks!</span>', 'aria-pressed="false" aria-label="Buy"'),
    css: [
      '& {perspective:540px;}',
      '& .nu-key {background:transparent;isolation:auto;}',
      '& span{background:var(--nu-light);color:var(--nu-dark);display:grid;place-items:center;position:absolute;inset:0;backface-visibility:hidden;border-radius:inherit;transform:perspective(440px) rotateX(0deg);transition:transform var(--nu-flip) cubic-bezier(.36,.03,.2,1.14);}',
      '& span:after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(165deg,#fff8,transparent 52%,#0004);opacity:.08;transition:opacity calc(var(--nu-flip)*.52);}',
      '& [aria-pressed="false"] span+span:after,& [aria-pressed="true"] span:first-child:after{opacity:.94;}',
      '& span+span{background:var(--nu-accent);color:var(--nu-ink);transform:perspective(440px) rotateX(180deg);}',
      '& [aria-pressed="true"] span{transform:perspective(440px) rotateX(-180deg);}',
      '& [aria-pressed="true"] span+span{transform:perspective(440px) rotateX(0deg);}'
    ].join('\n'),
    init: function flip(root) {
      const key = root.querySelector('button');
      key.addEventListener('click', () => {
        const reverse = key.getAttribute('aria-pressed') === 'true';
        key.setAttribute('aria-pressed', String(!reverse));
        key.setAttribute('aria-label', reverse ? 'Buy' : 'Thanks!');
      });
    }
  }),
  morph({
    id: 'peel',
    name: 'Peel',
    theme: 'light',
    tip: 'Solleva l’angolo del pulsante come un adesivo e scopri il cuore nascosto.',
    markup: button('<span>' + icon('heart', true) + '</span><b>Peel</b><i></i>'),
    css: [
      '& .nu-key{background:var(--nu-accent);color:var(--nu-ink);width:126px;}',
      '& b{display:grid;place-items:center;position:absolute;inset:0;border-radius:inherit;background:var(--nu-light);color:var(--nu-dark);clip-path:polygon(0 0,130% 0,100% 100%,0 100%);transition:clip-path .5s var(--nu-ease),color .19s .13s;}',
      '& .nu-heart{width:21px;height:21px;}',
      '& span{position:absolute;right:13px;transform:translate(-5px,2px) scale(.5) rotate(-17deg);transition:transform .33s var(--nu-ease);}',
      '& i{position:absolute;top:0;right:0;width:39px;height:59px;border-radius:100% 0 0 62% / 65% 0 0 46%;background:linear-gradient(90deg,#f6f5f0,#d0d0cb 28%,#a7a69f 72%,#eeeee8 97%,#fff);box-shadow:-4px 3px 6px #0003;transform:translate(14px,-9px) rotate(37deg) scaleX(.015);transform-origin:100% 50%;opacity:0;transition:transform .5s var(--nu-ease),opacity .24s;}',
      '&[data-hot] b{clip-path:polygon(0 0,77% 0,48% 100%,0 100%);color:transparent;transition-delay:0s;}',
      '&[data-hot] i{transform:translate(-47px,-5.5px) rotate(37deg);opacity:1;}',
      '&[data-hot] span{transform:translate(0,0) scale(1) rotate(0);transition:transform .47s .1s cubic-bezier(.21,1.5,.31,1);}'
    ].join('\n')
  }),
  morph({
    id: 'tooltip',
    name: 'Tooltip',
    tip: 'Sfiora il pulsante o raggiungilo con Tab per leggere la scorciatoia. Esc chiude il suggerimento.',
    markup: button('Save<span role="tooltip">Ctrl + S</span>', 'aria-label="Save, Ctrl + S"'),
    css: [
      '& span{position:absolute;left:50%;bottom:calc(100% + 13px);padding:7px 12px;border-radius:7px;color:var(--nu-ink);background:var(--nu-accent);font-size:13px;opacity:0;transform-origin:50% 100%;transform:translate(-50%,7px) scale(.8);transition:opacity .14s,transform .19s ease-in;pointer-events:none;}',
      '& span:after{content:"";position:absolute;bottom:-4px;left:50%;width:9px;height:9px;background:inherit;transform:translateX(-50%) rotate(45deg);}',
      '& span:before{content:"";position:absolute;inset:0 0 -15px;}',
      '&[data-hot] span{opacity:1;transform:translate(-50%,0) scale(1);pointer-events:auto;transition:opacity .14s,transform .37s cubic-bezier(.2,1.42,.32,1);}'
    ].join('\n'),
    init: function shortcut(root) {
      const mac = /Mac|iPhone|iPad/.test(navigator.platform);
      if (mac) {
        root.querySelector('span').textContent = '⌘ + S';
        root.querySelector('button').setAttribute('aria-label', 'Save, Command + S');
      }
      root.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && root.hasAttribute('data-hot')) {
          e.preventDefault();
          root.removeAttribute('data-hot');
        }
      });
    }
  }),
  morph({
    id: 'gooey-split',
    name: 'Gooey Split',
    theme: 'light',
    tip: 'Il pulsante si allunga fino a separarsi in due elementi uniti da un sottile ponte.',
    markup: button('<span>New</span><i>' + icon('plus') + '</i>'),
    css: [
      '& .nu-key{width:140px;padding:0;background:transparent;}',
      '& span, & i{position:absolute;inset-block:0;display:grid;place-items:center;border-radius:99px;transition:transform var(--nu-split) cubic-bezier(.18,1.22,.34,1);}',
      '& span{width:80px;transform:translateX(0);z-index:2;}',
      '& span:before{content:"";z-index:-1;position:absolute;inset:0;border-radius:inherit;background:var(--nu-light);transform:scaleX(1.34);transition:transform var(--nu-split) var(--nu-ease);}',
      '& i{width:48px;transform:translateX(26px) rotate(-95deg) scale(.83);background:var(--nu-accent);color:var(--nu-ink);}',
      '& .nu-key:after{content:"";position:absolute;top:0;left:46%;height:100%;width:45px;background:linear-gradient(to right,var(--nu-light),var(--nu-accent));z-index:-1;transform:scaleY(.75);transition:transform calc(var(--nu-split)*.86) cubic-bezier(.4,0,.75,.86);border-radius:8px;clip-path:polygon(0 0,18% 18%,32% 26%,50% 30%,68% 26%,82% 18%,100% 0,100% 100%,82% 82%,68% 74%,50% 70%,32% 74%,18% 82%,0 100%);}',
      '&[data-hot] .nu-key:after{transform:scaleY(0);}',
      '&[data-hot] span{transform:translateX(-30px);}',
      '&[data-hot] span:before{transform:scaleX(1);}',
      '&[data-hot] i{transform:translateX(46px) rotate(0) scale(1);}',
      '& .nu-plus{width:24px;height:24px;}'
    ].join('\n')
  })
];
