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
      '& span{display:inline-grid;height:1.28em;overflow:hidden;white-space:pre;}',
      '& i{font-style:normal;line-height:1.28;transition:transform .39s var(--nu-ease) var(--delay);}',
      '& i+i{color:var(--nu-accent);}',
      '&[data-hot] i{transform:translateY(-100%);}'
    ].join('\n'),
    init: function letters(root) {
      const key = root.querySelector('button');
      const label = key.textContent;
      key.setAttribute('aria-label', label);
      key.replaceChildren();
      Array.from(label).forEach((letter, index) => {
        const frame = document.createElement('span');
        frame.setAttribute('aria-hidden', 'true');
        frame.style.setProperty('--delay', index * 32 + 'ms');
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
    markup: button('Next<span>' + icon('arrow') + icon('arrow') + '</span>'),
    css: [
      '& span{display:flex;align-items:center;overflow:hidden;width:21px;gap:7px;flex-direction:row-reverse;}',
      '& .nu-icon{width:21px;height:21px;transition:transform .41s var(--nu-ease);}',
      '& .nu-icon+.nu-icon{color:#c3320b;}',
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
      '& span{background:var(--nu-light);color:var(--nu-dark);display:grid;place-items:center;position:absolute;inset:0;backface-visibility:hidden;border-radius:inherit;transform:perspective(440px) rotateX(0deg);transition:transform .61s cubic-bezier(.36,.03,.13,1.22);}',
      '& span+span{background:var(--nu-accent);transform:perspective(440px) rotateX(180deg);}',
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
      '& .nu-key{background:var(--nu-accent);width:126px;}',
      '& b{display:grid;place-items:center;position:absolute;inset:0;border-radius:inherit;background:var(--nu-light);color:var(--nu-dark);clip-path:polygon(0 0,130% 0,100% 100%,0 100%);transition:clip-path .5s var(--nu-ease),color .19s .13s;}',
      '& .nu-heart{width:21px;height:21px;}',
      '& span{position:absolute;right:13px;scale:.52;transition:scale .43s .05s var(--nu-ease);}',
      '& i{position:absolute;top:0;right:0;width:42px;height:50px;border-radius:48% 0 0 48%;background:linear-gradient(95deg,#878582,#cac9c1 41%,#ecebe7);box-shadow:-4px 2px 6px #0004;transform:translateX(8px) rotate(37deg) scaleX(.01);transform-origin:100% 68%;opacity:0;transition:transform .5s var(--nu-ease),opacity .24s;}',
      '&[data-hot] b{clip-path:polygon(0 0,77% 0,48% 100%,0 100%);color:transparent;transition-delay:0s;}',
      '&[data-hot] i{transform:translate(-45px,-10px) rotate(37deg);opacity:1;}',
      '&[data-hot] span{scale:1;}'
    ].join('\n')
  }),
  morph({
    id: 'tooltip',
    name: 'Tooltip',
    tip: 'Sfiora il pulsante o raggiungilo con Tab per leggere la scorciatoia. Esc chiude il suggerimento.',
    markup: button('Save<span role="tooltip">Ctrl + S</span>', 'aria-label="Save, Ctrl + S"'),
    css: [
      '& span{position:absolute;left:50%;bottom:calc(100% + 13px);padding:7px 12px;border-radius:7px;color:var(--nu-dark);background:var(--nu-accent);font-size:13px;opacity:0;transform-origin:50% 100%;transform:translate(-50%,7px) scale(.8);transition:opacity .24s,transform .33s cubic-bezier(.17,1.6,.37,1);pointer-events:none;}',
      '& span:after{content:"";position:absolute;bottom:-4px;left:50%;width:9px;height:9px;background:inherit;transform:translateX(-50%) rotate(45deg);}',
      '& span:before{content:"";position:absolute;inset:0 0 -15px;}',
      '&[data-hot] span{opacity:1;transform:translate(-50%,0) scale(1);pointer-events:auto;}'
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
      '& span, & i{position:absolute;inset-block:0;display:grid;place-items:center;border-radius:99px;transition:transform .56s cubic-bezier(.18,1.28,.34,1),width .46s var(--nu-ease),background .31s;}',
      '& span{background:var(--nu-light);width:107px;transform:translateX(0);z-index:2;}',
      '& i{width:48px;transform:translateX(26px) rotate(-95deg) scale(.83);background:var(--nu-accent);}',
      '& .nu-key:after{content:"";position:absolute;top:0;left:56%;height:100%;width:33px;background:linear-gradient(to right,var(--nu-light),var(--nu-accent));z-index:-1;transform:scaleY(.75);transition:transform .48s cubic-bezier(.47,0,.91,.79);border-radius:8px;clip-path:polygon(0 0,18% 18%,32% 26%,50% 30%,68% 26%,82% 18%,100% 0,100% 100%,82% 82%,68% 74%,50% 70%,32% 74%,18% 82%,0 100%);}',
      '&[data-hot] .nu-key:after{transform:scaleY(0);}',
      '&[data-hot] span{width:80px;transform:translateX(-30px);}',
      '&[data-hot] i{transform:translateX(46px) rotate(0) scale(1);}',
      '& .nu-plus{width:24px;height:24px;}'
    ].join('\n')
  })
];
