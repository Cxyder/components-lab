import { define, button } from '../component.mjs';
import { icon } from '../icons.mjs';
const control = (options) => define({ group: 'Controlli', ...options });

export default [
  control({
    id: 'day-night',
    name: 'Day / Night',
    theme: 'custom',
    tip: 'Alterna giorno e notte. Sole, luna, nuvole e stelle si muovono su livelli separati.',
    markup: button(
      '<i class="nu-stars"></i><i class="nu-cloud"></i><b></b>',
      'role="switch" aria-checked="false" aria-label="Night mode"'
    ),
    css: [
      '& .nu-key{position:relative;width:111px;height:50px;border-radius:99px;background:#efece3;box-shadow:0 0 0 1px #9998;transition:background var(--nu-sky);overflow:hidden;}',
      '& .nu-stars{background:#fffcf2;width:3px;height:3px;position:absolute;top:15px;left:19px;border-radius:50%;box-shadow:9px 16px #fff,18px 4px #fff,25px 20px #ddd,34px -3px #fff,-6px 10px #f4e3bf;transform:translate(5px,-36px);opacity:0;transition:opacity .23s,transform var(--nu-sky) var(--nu-ease);}',
      '& .nu-cloud{position:absolute;background:#cfcbc2;right:-6px;bottom:-12px;width:42px;height:42px;border-radius:50%;box-shadow:-16px 8px #cfcbc2,-33px 15px #cfcbc2;transition:transform var(--nu-sky) var(--nu-ease);}',
      '& b{position:absolute;display:block;width:38px;height:38px;border-radius:50%;top:6px;left:6px;background:var(--nu-accent);transform:translateX(0);box-shadow:0 0 0 5px color-mix(in srgb,var(--nu-accent) 10%,transparent),0 0 0 10px color-mix(in srgb,var(--nu-accent) 6%,transparent);transition:transform var(--nu-sky) cubic-bezier(.36,.02,.14,1.075),background var(--nu-sky);}',
      '& b:before{content:"";display:block;width:9px;height:9px;border-radius:50%;position:absolute;background:#cccac5;left:7px;top:8px;box-shadow:13px 10px #ddd9d2,5px 16px 0 -2px #c5c3c0;opacity:0;transition:opacity .28s;}',
      '& [aria-checked=true]{background:#1b1b20;}',
      '& [aria-checked=true] .nu-cloud{transform:translate(9px,38px);}',
      '& [aria-checked=true] .nu-stars{transform:none;opacity:1;transition-delay:60ms;}',
      '& [aria-checked=true] b{transform:translateX(61px) rotate(110deg);background:#f7f5eb;box-shadow:0 0 0 5px #ffffff0b,0 0 0 10px #ffffff06;}',
      '& [aria-checked=true] b:before{opacity:1;}'
    ].join('\n'),
    init: function dayNight(root) {
      const key = root.querySelector('button');
      key.addEventListener('click', () => {
        const night = key.getAttribute('aria-checked') === 'false';
        key.setAttribute('aria-checked', String(night));
        root.dispatchEvent(new CustomEvent('numen:theme', { bubbles: true, detail: { night } }));
      });
    }
  }),
  control({
    id: 'play-pause',
    name: 'Play / Pause',
    theme: 'line',
    tip: 'Premi Play per animare l’onda, poi metti in pausa. La dimostrazione è silenziosa.',
    markup: button(
      '<i>' +
        icon('play', true) +
        icon('pause', true) +
        '</i><span>Play</span><b aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></b>',
      'aria-label="Play" aria-pressed="false"'
    ),
    css: [
      '& .nu-key{width:133px;}',
      '& .nu-key>i{position:absolute;left:18px;display:grid;place-items:center;}',
      '& .nu-icon{grid-area:1/1;transition:transform .34s var(--nu-ease),opacity .26s;}',
      '& .nu-pause, & [aria-pressed=true] .nu-play{opacity:0;transform:rotate(-60deg) scale(.3);}',
      '& [aria-pressed=true] .nu-pause{opacity:1;transform:none;}',
      '& span{padding-left:17px;transition:opacity .25s,transform .33s;}',
      '& b{position:absolute;right:18px;display:flex;align-items:center;gap:4px;scale:.7;opacity:0;transition:opacity .28s,scale .33s;}',
      '& b i{width:4px;height:22px;border-radius:8px;background:var(--nu-accent);}',
      '& b i:nth-child(1){height:12px;animation-delay:-.17s;} & b i:nth-child(2){height:20px;animation-delay:-.58s;}',
      '& b i:nth-child(3){height:16px;animation-delay:-.37s;} & b i:nth-child(4){height:26px;animation-delay:-.23s;}',
      '& b i:nth-child(5){height:22px;animation-delay:-.66s;} & b i:nth-child(6){height:17px;animation-delay:-.34s;} & b i:nth-child(7){height:12px;animation-delay:-.09s;}',
      '& [aria-pressed=true] span{opacity:0;transform:translateY(-6px);}',
      '& [aria-pressed=true] b{opacity:1;scale:1;}',
      '& [aria-pressed=true] b i{animation-name:NU_sound;animation-duration:var(--nu-tempo);animation-iteration-count:infinite;animation-timing-function:ease-in-out;}',
      '&[data-still] b i{animation-play-state:paused;}',
      '@keyframes NU_sound{0%,100%{scale:1 .3;}34%{scale:1 1;}62%{scale:1 .48;}78%{scale:1 .76;}}'
    ].join('\n'),
    init: function play(root) {
      const key = root.querySelector('button');
      key.addEventListener('click', () => {
        const playing = key.getAttribute('aria-pressed') === 'false';
        key.setAttribute('aria-pressed', String(playing));
        key.setAttribute('aria-label', playing ? 'Pause' : 'Play');
        root.dispatchEvent(new CustomEvent('numen:play', { bubbles: true, detail: { playing } }));
      });
    }
  }),
  control({
    id: 'stepper',
    name: 'Stepper',
    theme: 'custom',
    tip: 'Premi Add, poi cambia la quantità. Torna a zero per richiudere il selettore.',
    markup:
      '<div class="nu-body"><button type="button" class="nu-add">Add</button><div class="nu-step" hidden><button type="button" aria-label="Decrease">' +
      icon('minus') +
      '</button><output>1</output><button type="button" aria-label="Increase">' +
      icon('plus') +
      '</button></div></div>',
    css: [
      '& .nu-body{position:relative;height:50px;width:156px;display:grid;place-items:center;}',
      '& .nu-body:before{content:"";position:absolute;inset:0;z-index:-1;background:#19191b;border:1px solid #787874;border-radius:99px;transform:scaleX(.65);transition:transform .34s cubic-bezier(.2,.94,.33,1.12);}',
      '&[data-open] .nu-body:before{transform:none;}',
      '& .nu-add{width:100px;height:100%;animation:NU_restore .28s var(--nu-ease);}',
      '@keyframes NU_restore{from{opacity:0;transform:translateY(-4px);}}',
      '& .nu-add:focus-visible {outline-offset:-4px;border-radius:99px;}',
      '& .nu-step{display:flex;justify-content:space-between;align-items:center;height:100%;width:100%;padding:5px;}',
      '& .nu-step button{border-radius:50%;background:var(--nu-light);color:var(--nu-dark);height:40px;width:40px;display:grid;place-items:center;transition:scale .18s;}',
      '& .nu-step button:last-child{background:var(--nu-accent);color:var(--nu-ink);}',
      '& .nu-step button:active{scale:.83;}',
      '& .nu-step button:focus-visible{outline-offset:-4px;outline-color:currentColor;}',
      '& output{display:block;min-width:40px;text-align:center;}',
      '&[data-open] .nu-step{animation:NU_reveal .3s var(--nu-ease);}',
      '@keyframes NU_reveal{from{opacity:0;scale:.8}to{opacity:1;scale:1}}'
    ].join('\n'),
    init: function stepper(root) {
      const open = root.querySelector('.nu-add'),
        keys = root.querySelector('.nu-step');
      const [minus, plus] = keys.querySelectorAll('button'),
        value = root.querySelector('output');
      let count = 0,
        digit;
      function update(next) {
        if (next < 0 || next > 99) return;
        const previous = count;
        count = next;
        value.value = String(count);
        open.hidden = count > 0;
        keys.hidden = !count;
        plus.disabled = count === 99;
        root.toggleAttribute('data-open', count > 0);
        if (!count) open.focus({ preventScroll: true });
        else if (!previous) plus.focus({ preventScroll: true });
        digit?.cancel();
        if (count && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          digit = value.animate(
            [
              { transform: 'translateY(' + (count > previous ? 10 : -10) + 'px)', opacity: 0.15 },
              { transform: 'none', opacity: 1 }
            ],
            { duration: 226, easing: 'ease-out' }
          );
        root.dispatchEvent(
          new CustomEvent('numen:change', { bubbles: true, detail: { value: count } })
        );
      }
      open.addEventListener('click', () => update(1));
      minus.addEventListener('click', () => update(count - 1));
      plus.addEventListener('click', () => update(count + 1));
    }
  }),
  control({
    id: 'share-split',
    name: 'Share Split',
    gesture: 'menu',
    theme: 'custom',
    tip: 'Apri il gruppo e scegli un canale di condivisione. La demo non contatta nessun servizio.',
    markup:
      button('Share', 'aria-expanded="false"') +
      '<div role="group" aria-label="Share" hidden><button type="button" aria-label="Link">' +
      icon('link') +
      '</button><button type="button" aria-label="Email">' +
      icon('mail') +
      '</button><button type="button" aria-label="Message">' +
      icon('chat') +
      '</button></div>',
    css: [
      '&{width:170px;height:50px;}',
      '& .nu-key{background:var(--nu-light);color:var(--nu-dark);width:116px;height:48px;border-radius:98px;}',
      '& [role=group]{display:flex;gap:8px;}',
      '& [role=group] button{width:46px;height:46px;display:grid;place-items:center;border-radius:50%;border:1px solid #676764;color:var(--nu-on-dark);background:#181818;transition:background .25s;animation:NU_fan .46s cubic-bezier(.17,1.59,.36,1) both;}',
      '& [role=group] button:first-child{--from:46px;}',
      '& [role=group] button:last-child{--from:-46px;}',
      '& [role=group] button:is(:hover,:focus-visible){background:#333;}',
      '& [role=group] button:active{scale:.91;}',
      '&[data-return] .nu-key{animation:NU_return .36s var(--nu-ease);}',
      '@keyframes NU_return{from{transform:scaleX(.56);opacity:.2;}64%{transform:scaleX(1.05);}}',
      '& .nu-icon{width:22px;height:22px;animation:NU_pop .43s .1s both;}',
      '@keyframes NU_fan{from{transform:translateX(var(--from,0px)) scale(.95);}to{transform:none;}}',
      '@keyframes NU_pop{from{opacity:0;scale:.5;}to{opacity:1;scale:1;}}'
    ].join('\n'),
    init: function share(root) {
      const key = root.querySelector('.nu-key'),
        group = root.querySelector('div');
      let timer;
      function close(message) {
        clearTimeout(timer);
        group.hidden = true;
        key.hidden = false;
        root.setAttribute('data-return', '');
        key.textContent = message || 'Share';
        key.setAttribute('aria-expanded', 'false');
        key.focus({ preventScroll: true });
        if (message) timer = setTimeout(() => (key.textContent = 'Share'), 1100);
      }
      key.addEventListener('click', () => {
        clearTimeout(timer);
        root.removeAttribute('data-return');
        key.hidden = true;
        key.setAttribute('aria-expanded', 'true');
        group.hidden = false;
        group.querySelector('button').focus({ preventScroll: true });
      });
      // Safari can blur a focused button on pointer-down, before click.
      group.addEventListener('mousedown', (e) => e.preventDefault());
      group.addEventListener('click', (e) => {
        const item = e.target.closest('button');
        if (!item) return;
        const channel = item.getAttribute('aria-label');
        root.dispatchEvent(new CustomEvent('numen:share', { bubbles: true, detail: { channel } }));
        close(channel);
      });
      root.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !group.hidden) {
          e.preventDefault();
          close();
        }
      });
      root.addEventListener('focusout', (e) => {
        if (group.contains(e.target) && !root.contains(e.relatedTarget)) {
          group.hidden = true;
          key.hidden = false;
          key.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }),
  control({
    id: 'search-expand',
    name: 'Search Expand',
    theme: 'custom',
    gesture: 'type',
    tip: 'Apri la lente e digita una ricerca. Premi Invio per confermare o Esc per chiudere.',
    markup:
      '<div role="search">' +
      button(icon('search'), 'aria-label="Search" aria-expanded="false"') +
      '<input type="search" aria-label="Search text" maxlength="64" autocomplete="off" placeholder="Search" disabled></div>',
    css: [
      '&{width:192px;container-type:inline-size;}',
      '& [role=search]{display:flex;align-items:center;position:relative;width:100%;height:48px;}',
      '& [role=search]:before{content:"";position:absolute;inset:0;z-index:-1;border-radius:99px;background:var(--nu-light);clip-path:inset(0 calc(50% - 24px) round 24px);transition:clip-path var(--nu-expand) var(--nu-ease);}',
      '& .nu-key{width:48px;height:48px;display:grid;place-items:center;flex:none;color:var(--nu-dark);border-radius:50%;transform:translateX(72px);transform:translateX(calc(50cqw - 24px));transition:transform var(--nu-expand) var(--nu-ease);}',
      '& .nu-key:focus-visible{outline:2px solid var(--nu-on-dark);outline-offset:4px;}',
      '&[data-open] [role=search]:focus-within{outline:2px solid var(--nu-on-dark);outline-offset:4px;border-radius:99px;}',
      '& input:focus-visible{outline:none;} & input:disabled{pointer-events:none;}',
      '& input {display:block;min-width:0;width:calc(100% - 53px);height:38px;border-radius:90px;background:var(--nu-dark);color:var(--nu-light);padding:0 13px;font-size:16px;opacity:0;caret-color:var(--nu-on-dark);transform:translateX(-10px);transition:opacity .12s,transform .28s var(--nu-ease);}',
      '& input::placeholder{color:#c0bfbc;}',
      '&[data-open] [role=search]:before{clip-path:inset(0 0 round 24px);}',
      '&[data-open] .nu-key{transform:translateX(0);}',
      '&[data-open] input{opacity:1;transform:none;transition-delay:calc(var(--nu-expand) * .32);}'
    ].join('\n'),
    init: function search(root) {
      const key = root.querySelector('button'),
        field = root.querySelector('input');
      function toggle(open) {
        root.toggleAttribute('data-open', open);
        key.setAttribute('aria-expanded', String(open));
        field.disabled = !open;
        if (open) field.focus({ preventScroll: true });
      }
      function commit() {
        root.dispatchEvent(
          new CustomEvent('numen:search', { bubbles: true, detail: { query: field.value.trim() } })
        );
        toggle(false);
        key.focus({ preventScroll: true });
      }
      key.addEventListener('mousedown', (e) => {
        if (!field.disabled) e.preventDefault();
      });
      key.addEventListener('click', () => {
        if (field.disabled) toggle(true);
        else commit();
      });
      field.addEventListener('keydown', (e) => {
        if (e.isComposing) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          commit();
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          field.value = '';
          toggle(false);
          key.focus({ preventScroll: true });
        }
      });
      root.addEventListener('focusout', (e) => {
        if (!root.contains(e.relatedTarget)) toggle(false);
      });
    }
  }),
  control({
    id: 'reactions',
    name: 'Reactions',
    theme: 'line',
    gesture: 'menu',
    tip: 'Apri il selettore, poi scegli un cuore, un sorriso o una stella.',
    markup:
      button('React', 'aria-label="React" aria-expanded="false"') +
      '<div role="group" aria-label="Reactions" hidden><button type="button" aria-label="Love">' +
      icon('heart', true) +
      '</button><button type="button" aria-label="Smile">' +
      icon('smile') +
      '</button><button type="button" aria-label="Star">' +
      icon('star', true) +
      '</button></div>',
    css: [
      '& [role=group]{position:absolute;bottom:calc(100% + 9px);display:flex;gap:1px;align-items:center;justify-content:center;padding:2px;background:var(--nu-light);border-radius:99px;box-shadow:0 4px 14px #0005;animation:NU_reveal .33s var(--nu-ease) both;transform-origin:50% 100%;z-index:2;}',
      '& [role=group] button{color:var(--nu-on-light);width:37px;height:37px;border-radius:50%;display:grid;place-items:center;animation:NU_show .38s cubic-bezier(.15,1.65,.36,1) both;}',
      '& [role=group] button:nth-child(2){animation-delay:.06s;}',
      '& [role=group] button:last-child{color:var(--nu-dark);animation-delay:.12s;}',
      '& [role=group] button:focus-visible{outline-offset:-2px;}',
      '& .nu-icon{width:23px;height:23px;transition:scale .23s;}',
      '& [role=group] button:is(:hover,:focus-visible) svg{scale:1.22;transform:translateY(-1px);}',
      '& .nu-key svg{color:var(--nu-on-dark);animation:NU_drop .48s cubic-bezier(.3,.06,.24,1) both;}',
      '& [role=group] button:active svg{scale:.88;}',
      '& [role=group] button:focus-visible{outline-color:var(--nu-dark);}',
      '@keyframes NU_reveal{from{opacity:0;transform:scale(.7);}to{opacity:1;transform:none;}}',
      '@keyframes NU_show{from{opacity:0;transform:translateY(7px) scale(.4);}to{opacity:1;transform:none;}}',
      '@keyframes NU_drop{from{opacity:0;transform:translate(var(--nu-from),-39px) scale(.63);}60%{transform:translateY(4px) scale(1.13);}to{transform:none;opacity:1;}}'
    ].join('\n'),
    init: function reactions(root) {
      const key = root.querySelector('.nu-key'),
        tray = root.querySelector('div');
      function open(value) {
        key.setAttribute('aria-expanded', String(value));
        tray.hidden = !value;
      }
      key.addEventListener('click', () => {
        key.focus({ preventScroll: true });
        open(tray.hidden);
      });
      tray.addEventListener('mousedown', (e) => e.preventDefault());
      tray.addEventListener('click', (e) => {
        const choice = e.target.closest('button');
        if (!choice) return;
        const reaction = choice.getAttribute('aria-label');
        key.style.setProperty('--nu-from', (Array.from(tray.children).indexOf(choice) - 1) * 38 + 'px');
        key.replaceChildren(choice.querySelector('svg').cloneNode(true));
        key.setAttribute('aria-label', 'Reaction: ' + reaction);
        key.focus({ preventScroll: true });
        open(false);
        root.dispatchEvent(new CustomEvent('numen:reaction', { bubbles: true, detail: { reaction } }));
      });
      root.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !tray.hidden) {
          e.preventDefault();
          open(false);
          key.focus({ preventScroll: true });
        } else if (
          !tray.hidden &&
          tray.contains(e.target) &&
          ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)
        ) {
          e.preventDefault();
          const options = Array.from(tray.children);
          const step = e.key === 'ArrowRight' ? 1 : -1;
          const i =
            e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? options.length - 1
                : (options.indexOf(e.target) + step + options.length) % options.length;
          options[i].focus({ preventScroll: true });
        } else if (e.key === 'ArrowDown' && e.target === key) {
          e.preventDefault();
          open(true);
          tray.querySelector('button').focus({ preventScroll: true });
        }
      });
      root.addEventListener('focusout', (e) => {
        if (!root.contains(e.relatedTarget)) open(false);
      });
    }
  })
];
