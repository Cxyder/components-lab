import { input } from './component.mjs';
import { icon } from './icons.mjs';

const quantity = ({ css, ...options }) =>
  input({
    ...options,
    css: [
      '&{display:inline-grid;width:min(240px,100%);color:var(--nu-light);gap:10px;font-weight:550;}',
      '& .nu-track{background:#0b0b0d; box-shadow:inset 0 0 0 1px #505052;border-radius:16px;position:relative;}',
      '& small{font-weight:500;letter-spacing:.01em;color:#b5b4b1;font-size:12px;line-height:1.35;text-align:center;}',
      '& .nu-cap{color:#c6c5c2;letter-spacing:.11em;text-transform:uppercase;font-size:10px;}',
      '& .nu-face {background:linear-gradient(180deg,#f9f8f6,#cbcacb);color:#171719;box-shadow:0 2px 6px #0005,inset 0 1px 0 #fff8;}',
      css
    ].join('\n')
  });

export default [
  quantity({
    id: 'tactile-stepper',
    name: 'Tactile Stepper',
    tip: 'Usa più e meno. Le cifre ruotano nel verso in cui stai cambiando la quantità.',
    markup:
      '<span class="nu-cap">Quantity</span><div class="nu-track" role="group" aria-label="Quantity"><button type="button" aria-label="Decrease">' +
      icon('minus') +
      '</button><span class="nu-drum"><output>1</output></span><button type="button" aria-label="Increase" class="nu-face">' +
      icon('plus') +
      '</button></div><small>Tap to adjust</small>',
    css: [
      '& .nu-track{width:218px;max-width:100%;padding:7px;display:grid;grid-template-columns:48px 1fr 48px;align-items:center;}',
      '& button{height:48px;display:grid;place-items:center;transition:scale .18s, filter .2s;border-radius:11px;}',
      '& button:first-child{background:linear-gradient(#454447,#28282b);box-shadow:inset 0 0 0 1px #ffffff18;}',
      '& button:active{scale:.91;filter:brightness(.85);}',
      '& button:focus-visible{outline-offset:1px;}',
      '& .nu-drum{display:block;position:relative;perspective:160px;overflow:hidden;text-align:center;line-height:37px;font-size:30px;font-weight:530;letter-spacing:-.03em;}',
      '& output{display:block;}',
      '& .nu-drum > span{position:absolute;inset:0;}'
    ].join('\n'),
    init: function tactile(root) {
      const [less, more] = root.querySelectorAll('button'),
        value = root.querySelector('output');
      let count = 1,
        incoming,
        outgoing;
      less.disabled = true;
      function change(delta) {
        const previous = count;
        count = Math.max(1, Math.min(99, count + delta));
        if (count === previous) return;
        const drum = value.parentElement;
        incoming?.cancel();
        outgoing?.cancel();
        drum.querySelector('span')?.remove();
        value.value = count;
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const old = document.createElement('span');
          old.setAttribute('aria-hidden', 'true');
          old.textContent = previous;
          drum.append(old);
          const timing = { duration: Number(root.dataset.turn), easing: 'cubic-bezier(.18,.79,.27,1)' };
          incoming = value.animate(
            [
              {
                transform: 'translateY(' + 100 * delta + '%) rotateX(' + -54 * delta + 'deg)',
                opacity: 0.32
              },
              { transform: 'none', opacity: 1 }
            ],
            timing
          );
          outgoing = old.animate(
            [
              { transform: 'none', opacity: 1 },
              {
                transform: 'translateY(' + -100 * delta + '%) rotateX(' + 54 * delta + 'deg)',
                opacity: 0.18
              }
            ],
            timing
          );
          outgoing.onfinish = () => old.remove();
        }
        less.disabled = count === 1;
        more.disabled = count === 99;
        root.dispatchEvent(
          new CustomEvent('numen:change', { bubbles: true, detail: { value: count } })
        );
      }
      less.addEventListener('click', () => change(-1));
      more.addEventListener('click', () => change(1));
    }
  }),
  quantity({
    id: 'scroll-picker',
    name: 'Scroll Picker',
    gesture: 'wheel',
    tip: 'Scorri o trascina la ruota. La velocità del rilascio determina dove si ferma. Puoi usare anche le frecce.',
    markup:
      '<span class="nu-cap">Quantity</span><div class="nu-track" role="spinbutton" aria-label="Quantity" aria-valuenow="2" aria-valuemin="1" aria-valuemax="20" tabindex="0"><div aria-hidden="true"></div></div><small>Swipe to select</small>',
    css: [
      '& .nu-track{width:158px;max-width:100%;height:100px;position:relative;overflow:hidden;cursor:grab;touch-action:pan-x pinch-zoom;user-select:none;}',
      '& .nu-track:active{cursor:grabbing;}',
      '& .nu-track:before{content:"";position:absolute;inset:33px 6px;background:#353538;box-shadow:inset 0 0 0 1px #ffffff09;border-radius:8px;}',
      '& .nu-track div{position:absolute;inset:0;mask-image:linear-gradient(transparent,#0006 14%,#000 38% 62%,#0006 86%,transparent);pointer-events:none;}',
      '& i{position:absolute;top:calc(50% - 17px);left:0;right:0;font:inherit;font-style:normal;text-align:center;line-height:34px;font-size:24px;}'
    ].join('\n'),
    init: function picker(root) {
      const dial = root.querySelector('[role=spinbutton]'),
        band = dial.querySelector('div');
      const min = Number(dial.getAttribute('aria-valuemin')),
        max = Number(dial.getAttribute('aria-valuemax'));
      let current = Number(dial.getAttribute('aria-valuenow')),
        goal = current,
        active,
        frame = 0,
        wheel = 0,
        lastWheel = 0;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const clamp = (x) => Math.min(max, Math.max(min, x));
      const digits = Array.from({ length: 5 }, () => band.appendChild(document.createElement('i')));
      function draw() {
        frame = 0;
        const nearest = Math.round(current);
        digits.forEach((element, i) => {
          const number = nearest - 2 + i,
            offset = number - current;
          const glyph = number >= min && number <= max ? String(number) : '';
          if (element.textContent !== glyph) element.textContent = glyph;
          element.style.transform =
            'translateY(' +
            offset * 32 +
            'px) scale(' +
            (1 - Math.min(0.25, Math.abs(offset) * 0.16)) +
            ')';
        });
      }
      function settle(next) {
        cancelAnimationFrame(frame);
        goal = clamp(Math.round(next));
        const start = current,
          begin = performance.now();
        const length =
          reduced.matches || start === goal ? 0 : Math.min(530, 208 + Math.abs(goal - start) * 50);
        function tick(now) {
          if (!root.isConnected) return;
          const t = length ? Math.min(1, Math.max(0, (now - begin) / length)) : 1;
          current = start + (goal - start) * (1 - Math.pow(1 - t, 3.8));
          draw();
          if (t < 1) {
            frame = requestAnimationFrame(tick);
            return;
          }
          if (Number(dial.getAttribute('aria-valuenow')) !== goal) {
            dial.setAttribute('aria-valuenow', String(goal));
            root.dispatchEvent(
              new CustomEvent('numen:change', { bubbles: true, detail: { value: goal } })
            );
          }
        }
        tick(begin);
      }
      dial.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        cancelAnimationFrame(frame);
        frame = 0;
        wheel = 0;
        const bounds = dial.getBoundingClientRect();
        active = {
          center: bounds.top + bounds.height / 2,
          stride: Math.max(bounds.height * 0.32, 1),
          id: e.pointerId,
          origin: current,
          y: e.clientY,
          last: e.clientY,
          when: e.timeStamp,
          speed: 0
        };
        if (e.isTrusted) dial.setPointerCapture(e.pointerId);
      });
      dial.addEventListener('pointermove', (e) => {
        if (e.pointerId !== active?.id) return;
        const dt = Math.max(1, e.timeStamp - active.when);
        const speed = ((active.last - e.clientY) * (32 / active.stride)) / dt;
        // A time-based filter smooths high-frequency input without frame-rate bias.
        active.speed += (speed - active.speed) * (1 - Math.exp(-dt / 21));
        active.last = e.clientY;
        active.when = e.timeStamp;
        current = clamp(active.origin + (active.y - e.clientY) / active.stride);
        if (!frame) frame = requestAnimationFrame(draw);
      });
      dial.addEventListener('pointerup', (e) => {
        if (e.pointerId !== active?.id) return;
        const tap = Math.abs(e.clientY - active.y) < 4;
        const speed = e.timeStamp - active.when < 90 ? active.speed : 0;
        const delta = tap
          ? Math.round((e.clientY - active.center) / active.stride)
          : reduced.matches
            ? 0
            : Math.min(3, Math.max(-3, (speed * Number(root.dataset.inertia)) / 100));
        active = null;
        settle(current + delta);
      });
      function cancel(e) {
        if (active?.id !== e.pointerId) return;
        active = null;
        settle(Number(dial.getAttribute('aria-valuenow')));
      }
      dial.addEventListener('lostpointercapture', cancel);
      dial.addEventListener('pointercancel', cancel);
      dial.addEventListener(
        'wheel',
        (e) => {
          if (e.ctrlKey || active || !e.deltaY) return;
          const step = Math.sign(e.deltaY);
          if (clamp(goal + step) === goal) return;
          e.preventDefault();
          if (e.timeStamp - lastWheel > 150 || Math.sign(wheel) !== step) wheel = 0;
          lastWheel = e.timeStamp;
          wheel += e.deltaY * (e.deltaMode ? 32 : 1);
          if (Math.abs(wheel) < 24) return;
          settle(goal + step);
          wheel = 0;
        },
        { passive: false }
      );
      dial.addEventListener('keydown', (e) => {
        const values = {
          ArrowUp: goal + 1,
          ArrowDown: goal - 1,
          PageUp: goal + 5,
          PageDown: goal - 5,
          Home: min,
          End: max
        };
        if (!active && Object.hasOwn(values, e.key)) {
          e.preventDefault();
          settle(values[e.key]);
        }
      });
      draw();
    }
  }),
  quantity({
    id: 'quick-presets',
    name: 'Quick Presets',
    tip: 'Seleziona un formato. Il cursore scorre sotto il numero scelto, anche passando direttamente da 1 a 12.',
    markup:
      '<span class="nu-cap">Pack size</span><div class="nu-track" role="group" aria-label="Pack size"><i class="nu-face"></i>' +
      [1, 3, 6, 12]
        .map((n) => '<button type="button" aria-pressed="' + (n === 3) + '">' + n + '</button>')
        .join('') +
      '</div><small role="status">3 units selected</small>',
    css: [
      '& .nu-track{padding:5px;display:flex;isolation:isolate;width:230px;max-width:100%;}',
      '& button{border-radius:11px;flex:1;min-width:0;height:49px;transition:color .3s;font-size:18px;}',
      '& button[aria-pressed=true]{color:var(--nu-dark);}',
      '& button:focus-visible{outline-offset:1px;}',
      '& i{display:block;position:absolute;top:5px;left:5px;bottom:5px;z-index:-1;border-radius:11px;width:calc((100% - 10px) / 4);transform:translateX(calc(var(--choice,1) * 100%));transition:transform var(--nu-travel) cubic-bezier(.22,1.16,.32,1);}'
    ].join('\n'),
    init: function presets(root) {
      const options = Array.from(root.querySelectorAll('button'));
      const label = root.querySelector('small');
      let change;
      options.forEach((key, index) =>
        key.addEventListener('click', () => {
          if (key.getAttribute('aria-pressed') === 'true') return;
          root.style.setProperty('--choice', index);
          for (const option of options) option.setAttribute('aria-pressed', String(key === option));
          const value = Number(key.textContent);
          label.textContent = value + (value === 1 ? ' unit' : ' units') + ' selected';
          change?.cancel();
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
            change = label.animate(
              [
                { opacity: 0.55, transform: 'translateY(3px)' },
                { opacity: 1, transform: 'none' }
              ],
              { duration: 225, easing: 'ease-out' }
            );
          root.dispatchEvent(new CustomEvent('numen:change', { bubbles: true, detail: { value } }));
        })
      );
    }
  }),

  quantity({
    id: 'direct-entry',
    name: 'Direct Entry',
    gesture: 'type',
    tip: 'Apri il tastierino, inserisci da 1 a 999 pezzi e conferma con la spunta. Esc ripristina il valore precedente.',
    markup:
      '<span class="nu-cap">Quantity</span><div class="nu-track"><input aria-label="Quantity in pieces" type="text" inputmode="none" autocomplete="off" value="12" maxlength="3"><span>pcs</span></div><div class="nu-pad" role="group" aria-label="Numeric keypad" inert><div>' +
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'erase', '0', 'check']
        .map(
          (n) =>
            '<button type="button" data-key="' +
            n +
            '"' +
            (n === 'erase' ? ' aria-label="Backspace"' : n === 'check' ? ' aria-label="Confirm"' : '') +
            '>' +
            (n.length === 1 ? n : icon(n)) +
            '</button>'
        )
        .join('') +
      '</div></div><small>Enter exact quantity</small>',
    css: [
      '&{width:205px;gap:0;}',
      '& .nu-track{display:flex;align-items:center;width:100%;margin-top:10px;height:53px;padding:0 12px;border-radius:12px;transition:height .3s var(--nu-ease),box-shadow .3s;}',
      '& input{width:100%;height:100%;font-size:23px;min-width:0;outline:0;caret-color:var(--nu-accent);}',
      '& input:focus-visible{outline:none;}',
      '& input::selection{background:#626267;color:white;}',
      '& .nu-track span{font-size:13px;color:#b9b8b5;}',
      '& small{height:25px;padding-top:10px;overflow:hidden;transition:height .3s,padding .3s;}',
      '& .nu-pad{display:grid;grid-template-rows:0fr;transition:grid-template-rows .35s var(--nu-ease),opacity .26s;opacity:0;width:100%;}',
      '& .nu-pad div{min-height:0;overflow:hidden;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:31px;}',
      '& button{background:#29292c;border-radius:6px;margin:2px;display:grid;place-items:center;transition:background .16s, color .16s; font-size:14px;}',
      '& button:focus-visible{outline-offset:-2px;}',
      '& button:hover,& button:active{color:#121214;background:#eee;} & button:active{scale:.93;}',
      '&[data-edit] .nu-pad button{animation:NU_key .28s var(--nu-ease) backwards;}',
      '&[data-edit] .nu-pad button:nth-child(n+4){animation-delay:35ms;} &[data-edit] .nu-pad button:nth-child(n+7){animation-delay:70ms;} &[data-edit] .nu-pad button:nth-child(n+10){animation-delay:105ms;}',
      '@keyframes NU_key{from{transform:translateY(-5px);opacity:0;}}',
      '& [data-key="check"]{color:var(--nu-accent);}',
      '&[data-edit] .nu-pad{grid-template-rows:1fr;opacity:1;}',
      '&[data-edit] .nu-track{height:40px;box-shadow:inset 0 0 0 1px var(--nu-light);}',
      '&[data-edit] small{height:0;padding:0;}'
    ].join('\n'),
    init: function direct(root) {
      const field = root.querySelector('input'),
        pad = root.querySelector('.nu-pad');
      let saved = field.value,
        replaceOnEntry = false;
      function open() {
        if (root.hasAttribute('data-edit')) return;
        root.setAttribute('data-edit', '');
        pad.inert = false;
        replaceOnEntry = true;
        field.select();
      }
      function finish(cancel = false) {
        if (!root.hasAttribute('data-edit')) return;
        const number = Number(field.value);
        const next =
          cancel || !Number.isInteger(number) || number < 1 || number > 999 ? saved : String(number);
        const changed = next !== saved;
        field.value = saved = next;
        root.removeAttribute('data-edit');
        pad.inert = true;
        if (root.contains(document.activeElement)) document.activeElement.blur();
        if (changed)
          root.dispatchEvent(
            new CustomEvent('numen:change', { bubbles: true, detail: { value: Number(next) } })
          );
      }
      field.addEventListener('focus', open);
      field.addEventListener('pointerdown', () => {
        if (root.hasAttribute('data-edit')) replaceOnEntry = false;
      });
      field.addEventListener('click', () => {
        open();
        if (replaceOnEntry) field.select();
      });
      field.addEventListener('keydown', () => {
        replaceOnEntry = false;
      });
      field.addEventListener('input', () => {
        replaceOnEntry = false;
        field.value = field.value.replace(/\D/g, '').slice(0, 3);
      });
      // Keep focus on the input. Cancelling pointerdown can also suppress
      // a touchscreen's click in WebKit, losing the digit entirely.
      pad.addEventListener('mousedown', (e) => e.preventDefault());
      pad.addEventListener('click', (e) => {
        const button = e.target.closest('button');
        if (!button) return;
        const key = button.dataset.key;
        if (key === 'check') return finish();
        const start = replaceOnEntry ? 0 : field.selectionStart;
        const end = replaceOnEntry ? field.value.length : field.selectionEnd;
        replaceOnEntry = false;
        if (key === 'erase') {
          field.setRangeText('', start === end ? Math.max(0, start - 1) : start, end, 'end');
        } else if (field.value.length - (end - start) < 3) field.setRangeText(key, start, end, 'end');
      });
      root.addEventListener('keydown', (e) => {
        if (!e.isComposing && (e.key === 'Escape' || (e.key === 'Enter' && e.target === field))) {
          e.preventDefault();
          finish(e.key === 'Escape');
        }
      });
      root.addEventListener('focusout', (e) => {
        if (!root.contains(e.relatedTarget)) finish();
      });
    }
  }),
  quantity({
    id: 'stock-selector',
    name: 'Stock Selector',
    gesture: 'drag',
    tip: 'Trascina sulla disponibilità. Il valore segue il dito e si ferma all’ultimo pezzo.',
    markup:
      '<span class="nu-cap">8 available</span><div class="nu-stock"><output class="nu-face">5</output><div aria-hidden="true">' +
      Array(8).fill('<i></i>').join('') +
      '</div><input type="range" min="1" max="8" value="5" aria-label="Quantity in stock"></div><small>5 selected / 8 available</small>',
    css: [
      '& .nu-stock{width:220px;max-width:100%;position:relative;padding-top:43px;container-type:inline-size;}',
      '& .nu-stock div{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;}',
      '& i{height:36px;border-radius:6px;background:#28282a;box-shadow:inset 0 0 0 1px #505054;overflow:hidden;position:relative;}',
      '& i:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#fff,#c8c8c8);transform:translateY(102%);transition:transform var(--nu-rise) var(--nu-ease);}',
      '& i[data-filled]:before{transform:none;}',
      '& input{appearance:none;position:absolute;bottom:-4px;left:0;width:100%;height:44px;opacity:0;cursor:ew-resize;touch-action:pan-y pinch-zoom;}',
      '& input::-webkit-slider-thumb{-webkit-appearance:none;width:calc((100cqw - 28px)/8);height:44px;} & input::-moz-range-thumb{width:calc((100cqw - 28px)/8);height:44px;border:0;}',
      '& .nu-stock:focus-within{outline:2px solid var(--nu-accent);outline-offset:6px;border-radius:6px;}',
      '& output{display:grid;place-items:center;position:absolute;top:0;width:41px;height:31px;border-radius:8px;left:clamp(0px,calc((var(--amount,5) - .5) * 12.5% - 20px),calc(100% - 41px));transition:transform .24s cubic-bezier(.24,.89,.26,1.08);}',
      '& output:after{content:"";position:absolute;bottom:-3px;background:#cccccd;transform:rotate(45deg);width:7px;height:7px;}',
      '@supports(width:1cqw){& output{--nu-center:calc((var(--amount,5) - .5)*(100cqw + 4px)/8 - 2px);left:0;transform:translateX(clamp(0px,calc(var(--nu-center) - 20.5px),calc(100cqw - 41px)));} & output:after{transform:translateX(clamp(-8px,calc(var(--nu-center) - 20.5px),0px)) translateX(clamp(0px,calc(var(--nu-center) - 100cqw + 20.5px),8px)) rotate(45deg);}}'
    ].join('\n'),
    init: function stock(root) {
      const field = root.querySelector('input'),
        bars = root.querySelectorAll('i');
      function update() {
        const value = field.valueAsNumber;
        root.style.setProperty('--amount', value);
        bars.forEach((bar, i) => bar.toggleAttribute('data-filled', i < value));
        root.querySelector('output').value = String(value);
        root.querySelector('small').textContent = value + ' selected / ' + field.max + ' available';
      }
      field.addEventListener('input', update);
      field.addEventListener('change', () =>
        root.dispatchEvent(
          new CustomEvent('numen:change', { bubbles: true, detail: { value: field.valueAsNumber } })
        )
      );
      update();
    }
  }),
  quantity({
    id: 'case-unit',
    name: 'Case & Unit',
    tip: 'Passa da pezzi a confezioni. La quantità totale resta identica, cambia l’unità di misura.',
    markup:
      '<span class="nu-cap">Order unit</span><div class="nu-track" role="group" aria-label="Unit"><i class="nu-face"></i><button type="button" aria-pressed="true">Pieces</button><button type="button" aria-pressed="false">Cases</button></div><div class="nu-quantity" data-items="24" data-pack="12"><output>24</output><span>pcs</span></div><small>24 pieces · 12 per case</small>',
    css: [
      '& .nu-track{width:218px;max-width:100%;isolation:isolate;display:flex;padding:5px;border-radius:12px;}',
      '& button{border-radius:8px;flex:1;height:37px;transition:color .25s;}',
      '& button:focus-visible{outline-offset:1px;}',
      '& button[aria-pressed=true]{color:var(--nu-dark);}',
      '& i{position:absolute;top:5px;bottom:5px;left:5px;width:calc((100% - 10px)/2);transition:transform .38s cubic-bezier(.23,1.21,.38,1);border-radius:8px;z-index:-1;}',
      '&[data-cases] i{transform:translateX(100%);}',
      '& .nu-quantity{display:flex;width:218px;max-width:100%;padding:0 14px;align-items:center;justify-content:space-between;overflow:hidden;border-radius:10px;height:46px;background:#272729;}',
      '& output{font-size:23px;}',
      '& .nu-quantity span{font-size:13px;color:#c1bfbe;}'
    ].join('\n'),
    init: function units(root) {
      const row = root.querySelector('.nu-quantity'),
        options = root.querySelectorAll('button');
      const total = Number(row.dataset.items),
        pack = Number(row.dataset.pack);
      let turn, unit;
      const count = row.querySelector('output'),
        label = row.querySelector('span');
      count.value = String(total);
      root.querySelector('small').textContent = total + ' pieces · ' + pack + ' per case';
      options.forEach((key, i) =>
        key.addEventListener('click', () => {
          if (key.getAttribute('aria-pressed') === 'true') return;
          const cases = i === 1;
          const value = cases ? total / pack : total;
          root.toggleAttribute('data-cases', cases);
          for (const button of options) button.setAttribute('aria-pressed', String(key === button));
          count.value = String(value);
          label.textContent = cases ? 'cases' : 'pcs';
          turn?.cancel();
          unit?.cancel();
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            unit = label.animate(
              [
                { transform: 'translateX(' + (cases ? 8 : -8) + 'px)', opacity: 0 },
                { transform: 'none', opacity: 1 }
              ],
              { duration: 260, easing: 'ease-out' }
            );
            turn = count.animate(
              [
                { transform: 'translateY(' + (cases ? 30 : -30) + 'px)', opacity: 0 },
                { transform: 'none', opacity: 1 }
              ],
              { duration: 330, easing: 'cubic-bezier(.25,.79,.25,1)' }
            );
          }
          root.dispatchEvent(
            new CustomEvent('numen:change', {
              bubbles: true,
              detail: { value, unit: label.textContent, items: total }
            })
          );
        })
      );
    }
  })
];
