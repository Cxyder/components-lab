import { input } from './component.mjs';
import { icon } from './icons.mjs';

// Share the contact mechanics, while each exported file retains its own
// self-contained implementation and semantics for the selected value.
function segment(root) {
  const track = root.querySelector('.nu-track');
  const keys = Array.from(track.querySelectorAll('button'));
  const face = track.querySelector('.nu-face');
  const labels = document.createElement('span');
  face.setAttribute('aria-hidden', 'true');
  for (const key of keys) {
    const text = document.createElement('b');
    text.textContent = key.textContent;
    labels.append(text);
  }
  face.append(labels);
  track.style.setProperty('--nu-slots', keys.length);
  root.style.setProperty(
    '--choice',
    keys.findIndex((key) => key.getAttribute('aria-pressed') === 'true')
  );
  const cap = (position) => Math.max(0, Math.min(position, keys.length - 1));
  let drag,
    skipClick = false,
    frame;
  function select(index) {
    const key = keys[index];
    if (!key || key.disabled) return;
    if (document.activeElement !== key) key.focus({ preventScroll: true });
    key.click();
  }
  function cancel(e) {
    if (!drag || (e.type === 'keydown' && e.key !== 'Escape')) return;
    if (e.type === 'keydown') e.preventDefault();
    skipClick = true;
    stop();
  }
  function stop() {
    window.removeEventListener('keydown', cancel, true);
    window.removeEventListener('blur', cancel);
    cancelAnimationFrame(frame);
    frame = 0;
    track.removeAttribute('data-panning');
    track.style.removeProperty('--nu-slide');
    drag = null;
  }
  function position(x) {
    return cap((x - drag.first) / drag.step);
  }
  track.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const i = keys.indexOf(e.target);
    if (i === -1) return;
    const jump = { Home: 0, End: keys.length - 1, ArrowRight: cap(i + 1), ArrowLeft: cap(i - 1) };
    if (!Object.hasOwn(jump, e.key)) return;
    e.preventDefault();
    stop();
    select(jump[e.key]);
  });
  track.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || drag) return;
    const key = e.target.closest('button');
    if (!key) return;
    skipClick = false;
    const box = key.getBoundingClientRect();
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      first: box.left + box.width * (0.5 - keys.indexOf(key)),
      step: Math.max(1, box.width)
    };
    // WebKit can leave keyboard focus outside the pressed button.
    window.addEventListener('keydown', cancel, true);
    window.addEventListener('blur', cancel);
    if (e.isTrusted) key.setPointerCapture(e.pointerId);
  });
  track.addEventListener(
    'pointermove',
    (e) => {
      if (drag?.id !== e.pointerId) return;
      if (!drag.panning) {
        const dx = Math.abs(e.clientX - drag.x),
          dy = Math.abs(e.clientY - drag.y);
        if (Math.max(dx, dy) < 5) return;
        if (dy > dx) {
          skipClick = true;
          stop();
          return;
        }
        drag.panning = true;
        track.setAttribute('data-panning', '');
      }
      drag.point = position(e.clientX);
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (drag?.panning) track.style.setProperty('--nu-slide', drag.point.toFixed(4));
        });
    },
    { passive: true }
  );
  track.addEventListener('pointerup', (e) => {
    if (drag?.id !== e.pointerId) return;
    const moved = drag.panning || Math.abs(e.clientX - drag.x) > 5;
    const choice = Math.round(position(e.clientX));
    stop();
    if (moved) {
      skipClick = true;
      select(choice);
    }
  });
  for (const name of ['pointercancel', 'lostpointercapture'])
    track.addEventListener(name, (e) => {
      if (drag?.id === e.pointerId) {
        skipClick = true;
        stop();
      }
    });
  // A drag commits on release. Suppress only the native follow-up click.
  track.addEventListener(
    'click',
    (e) => {
      if (skipClick && e.detail) {
        skipClick = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true
  );
}

const segments = [
  '& .nu-track{--nu-pos:var(--nu-slide,var(--choice,0));isolation:isolate;display:flex;align-items:stretch;padding:5px;max-width:100%;direction:ltr;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none;}',
  '& .nu-track button{flex:1;min-width:0;display:grid;place-items:center;touch-action:pan-y pinch-zoom;outline-offset:1px;}',
  '& .nu-track button:focus-visible{outline:2px solid var(--nu-on-dark);}',
  '& .nu-track button:active{scale:.95;} & .nu-track[data-panning] button{cursor:grabbing;}',
  '& .nu-track i{position:absolute;inset:5px auto 5px 5px;pointer-events:none;overflow:hidden;font:inherit;width:calc((100% - 10px) / var(--nu-slots));transform:translateX(calc(var(--nu-pos)*100%));z-index:1;}',
  '& .nu-track i>span{display:flex;width:calc(100% * var(--nu-slots));height:100%;transform:translateX(calc(var(--nu-pos)*-100% / var(--nu-slots)));}',
  '& .nu-track i b{display:grid;flex:1;min-width:0;place-items:center;font:inherit;}',
  '& .nu-track i,& .nu-track i>span{transition:transform var(--nu-speed) cubic-bezier(.22,.91,.23,1.05);}',
  '& .nu-track[data-panning] :is(i,i>span){transition:none;}',
  '& .nu-track i:after{content:"";position:absolute;bottom:4px;left:50%;width:22px;height:2px;background:var(--nu-accent);border-radius:1em;transform:translateX(-50%) scaleX(.46);transition:transform .3s var(--nu-ease);}',
  '& .nu-track:active i:after,& .nu-track:focus-within i:after{transform:translateX(-50%) scaleX(1);}'
].join('\n');

const quantity = ({ css, ...options }) =>
  input({
    ...options,
    css: [
      '&{display:inline-grid;width:min(240px,100%);color:var(--nu-light);gap:10px;font-weight:550;}',
      '& .nu-track{background:linear-gradient(#0b0b0d,#111113);box-shadow:inset 0 0 0 1px #4c4c50,inset 0 2px 6px #0006,0 1px 0 #ffffff0f;border-radius:16px;position:relative;}',
      '& small{font-weight:500;letter-spacing:.01em;color:#b5b4b1;font-size:12px;line-height:1.35;text-align:center;}',
      '& .nu-cap{color:#c6c5c2;letter-spacing:.11em;text-transform:uppercase;font-size:10px;}',
      '& .nu-face{background:linear-gradient(178deg,#fffefa 1%,#efeeeb 44%,#d1d0ce 98%);color:#161618;box-shadow:0 3px 6px #0006,inset 0 1px 0 #fff,inset 0 -2px 1px #0002,inset 0 0 0 1px #fff3;}',
      css
    ].join('\n')
  });

export default [
  quantity({
    id: 'tactile-stepper',
    name: 'Tactile Stepper',
    tip: 'Premi più o meno per cambiare di un’unità. Tieni premuto per accelerare, rilascia per fermarti.',
    markup:
      '<span class="nu-cap">Quantity</span><div class="nu-track" role="group" aria-label="Quantity"><button type="button" aria-label="Decrease">' +
      icon('minus') +
      '</button><span class="nu-drum"><output>1</output></span><button type="button" aria-label="Increase" class="nu-face">' +
      icon('plus') +
      '</button></div><small>Tap to adjust</small>',
    css: [
      '& .nu-track{width:218px;max-width:100%;padding:7px;display:grid;grid-template-columns:48px 1fr 48px;align-items:center;}',
      '& button{height:48px;display:grid;place-items:center;position:relative;transition:transform .26s cubic-bezier(.18,1.52,.38,1), opacity .18s;border-radius:11px;-webkit-touch-callout:none;}',
      '& button:first-child{background:linear-gradient(165deg,#46464a,#232327);box-shadow:inset 0 0 0 1px #ffffff18,inset 0 1px 1px #ffffff24,0 2px 3px #0006;}',
      '& button:active:not(:disabled){transform:translateY(1.5px) scale(.94);transition-duration:.08s;} & button:before{content:"";position:absolute;bottom:5px;width:10px;height:2px;border-radius:2px;background:var(--nu-accent);transform:scaleX(0);opacity:0;transition:opacity .15s,transform .28s var(--nu-ease);} & button:is(:hover,:active,:focus-visible):not(:disabled):before{transform:none;opacity:1;}',
      '& button:focus-visible{outline-offset:1px;}',
      '& .nu-drum{display:grid;place-items:center;position:relative;overflow:hidden;font-size:30px;line-height:38px;font-weight:550;direction:ltr;mask-image:linear-gradient(transparent,#000 20% 80%,transparent);}',
      '&[data-nu-ready] output{position:absolute;height:1px;width:1px;clip-path:inset(50%);overflow:hidden;}',
      '& .nu-spools{display:flex;transition:transform .22s var(--nu-ease);pointer-events:none;color:var(--nu-light);}',
      '& .nu-spools[data-one]{transform:translateX(-.5ch);}',
      '& .nu-spools i{position:relative;display:grid;place-items:center;width:1ch;perspective:150px;min-height:38px;font:inherit;}',
      '& .nu-spools b{grid-area:1/1;font:inherit;backface-visibility:hidden;}',
      '& .nu-spools b+b{opacity:0;}'
    ].join('\n'),
    init: function tactile(root) {
      const [less, more] = root.querySelectorAll('button'),
        value = root.querySelector('output');
      let count = Number(value.value),
        press,
        timer,
        suppressClick = false;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      // Two reusable layers per column. A carry rolls the tens separately.
      const spools = document.createElement('span');
      spools.className = 'nu-spools';
      spools.setAttribute('aria-hidden', 'true');
      const columns = Array.from({ length: 2 }, () => {
        const slot = document.createElement('i');
        const face = document.createElement('b'),
          ghost = document.createElement('b');
        slot.append(face, ghost);
        spools.append(slot);
        return { face, ghost };
      });
      value.parentElement.append(spools);
      function roll(delta) {
        const chars = String(count).padStart(2, ' ');
        spools.toggleAttribute('data-one', count < 10);
        columns.forEach((column, index) => {
          const { face, ghost } = column;
          if (face.textContent === chars[index]) return;
          column.enter?.cancel();
          column.leave?.cancel();
          ghost.textContent = face.textContent;
          face.textContent = chars[index];
          if (!delta || reduced.matches) return;
          const turn = Number(root.dataset.turn);
          const length = press?.turns ? Math.min(turn, 142) : turn;
          const timing = {
            duration: length,
            delay: index === 0 ? length * 0.065 : 0,
            fill: 'backwards',
            easing: 'cubic-bezier(.19,.8,.24,1)'
          };
          const rest = { transform: 'translateY(0%) rotateX(0deg)', opacity: 1 };
          const edge = (side) => ({
            transform: 'translateY(' + side * 96 + '%) rotateX(' + -side * 56 + 'deg)',
            opacity: 0.15
          });
          column.enter = face.animate([edge(delta), rest], timing);
          column.leave = ghost.animate([rest, edge(-delta)], timing);
        });
      }
      roll(0);
      less.disabled = count === 1;
      function change(delta) {
        const previous = count;
        count = Math.max(1, Math.min(99, count + delta));
        if (count === previous) return;
        value.value = count;
        roll(delta);
        less.disabled = count === 1;
        more.disabled = count === 99;
        root.dispatchEvent(
          new CustomEvent('numen:change', { bubbles: true, detail: { value: count } })
        );
      }
      function finish() {
        clearTimeout(timer);
        press = null;
        document.removeEventListener('visibilitychange', cancel);
        window.removeEventListener('blur', cancel);
        window.removeEventListener('keydown', cancel, true);
      }
      function cancel(e) {
        if (!press || (e.type === 'keydown' && e.key !== 'Escape')) return;
        if (e.type === 'keydown') e.preventDefault();
        suppressClick = true;
        finish();
      }
      function repeat() {
        if (!press || !root.isConnected || document.hidden || press.key.disabled) return finish();
        suppressClick = true;
        const { delta } = press;
        change(delta);
        if (press && !press.key.disabled)
          timer = setTimeout(repeat, Math.max(72, 150 - ++press.turns * 9));
        else finish();
      }
      for (const [key, delta] of [
        [less, -1],
        [more, 1]
      ]) {
        key.addEventListener('pointerdown', (e) => {
          if (!e.isPrimary || e.button !== 0 || key.disabled || press) return;
          suppressClick = false;
          press = { key, delta, id: e.pointerId, bounds: key.getBoundingClientRect(), turns: 0 };
          document.addEventListener('visibilitychange', cancel);
          window.addEventListener('blur', cancel);
          window.addEventListener('keydown', cancel, true);
          if (e.isTrusted) key.setPointerCapture(e.pointerId);
          timer = setTimeout(repeat, 430);
        });
        key.addEventListener(
          'pointermove',
          (e) => {
            if (press?.id !== e.pointerId) return;
            const b = press.bounds;
            if (
              e.clientX < b.left - 6 ||
              e.clientX > b.right + 6 ||
              e.clientY < b.top - 6 ||
              e.clientY > b.bottom + 6
            ) {
              suppressClick = true;
              finish();
            }
          },
          { passive: true }
        );
        for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
          key.addEventListener(name, (e) => {
            if (press?.id === e.pointerId) finish();
          });
        key.addEventListener('click', (e) => {
          if (e.detail && suppressClick) {
            suppressClick = false;
            return;
          }
          change(delta);
        });
      }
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
      '& .nu-track{width:166px;max-width:100%;height:106px;position:relative;overflow:hidden;cursor:grab;touch-action:pan-x pinch-zoom;user-select:none;-webkit-user-select:none;}',
      '& .nu-track:active{cursor:grabbing;}',
      '& .nu-track:before{content:"";position:absolute;inset:35px 7px;background:linear-gradient(180deg,#3b3b40,#2e2e32);box-shadow:inset 0 0 0 1px #ffffff0e,inset 0 1px 0 #ffffff0d,0 2px 4px #0003;border-radius:9px;} & .nu-track:after{content:"";position:absolute;inset:calc(50% - 1px) 14px auto;height:2px;background:linear-gradient(90deg,var(--nu-accent) 7px,transparent 7px calc(100% - 7px),var(--nu-accent) calc(100% - 7px));border-radius:2px;opacity:.72;transition:transform .22s var(--nu-ease),opacity .24s;pointer-events:none;} &[data-spinning] .nu-track:after{opacity:1;transform:scaleX(.95);}',
      '& .nu-track div{position:absolute;inset:0;perspective:310px;mask-image:linear-gradient(transparent,#0006 14%,#000 38% 62%,#0006 86%,transparent);pointer-events:none;}',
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
          const angle = (offset * Math.PI) / 6;
          const y = Math.sin(angle) * 64;
          const z = (Math.cos(angle) - 1) * 64;
          element.style.transform =
            'translate3d(0,' +
            y.toFixed(2) +
            'px,' +
            z.toFixed(2) +
            'px) rotateX(' +
            (-30 * offset).toFixed(2) +
            'deg) scale(' +
            (1 - 0.095 * Math.min(Math.abs(offset), 2)).toFixed(3) +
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
          if (!root.isConnected) {
            current = goal = Number(dial.getAttribute('aria-valuenow'));
            draw();
            return;
          }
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
        if (!length) tick(begin);
        else frame = requestAnimationFrame(tick);
      }
      dial.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || e.button !== 0 || active) return;
        cancelAnimationFrame(frame);
        frame = 0;
        wheel = 0;
        const bounds = dial.getBoundingClientRect();
        active = {
          center: bounds.top + bounds.height / 2,
          stride: Math.max(bounds.height * (32 / 106), 1),
          id: e.pointerId,
          origin: current,
          y: e.clientY,
          last: e.clientY,
          when: e.timeStamp,
          speed: 0
        };
        if (e.isTrusted) dial.setPointerCapture(e.pointerId);
        root.setAttribute('data-spinning', '');
      });
      dial.addEventListener('pointermove', (e) => {
        if (e.pointerId !== active?.id) return;
        const dt = Math.max(1, e.timeStamp - active.when);
        const speed = ((active.last - e.clientY) * (32 / active.stride)) / dt;
        // A time-based filter smooths high-frequency input without frame-rate bias.
        active.speed += (speed - active.speed) * (1 - Math.exp(-dt / 21));
        active.last = e.clientY;
        active.when = e.timeStamp;
        active.moved = active.moved || Math.abs(e.clientY - active.y) >= 4;
        const raw = active.origin + (active.y - e.clientY) / active.stride;
        current = reduced.matches
          ? clamp(Math.round(raw))
          : clamp(raw) + Math.tanh((raw - clamp(raw)) * 1.6) * 0.23;
        if (!frame) frame = requestAnimationFrame(draw);
      });
      dial.addEventListener('pointerup', (e) => {
        if (e.pointerId !== active?.id) return;
        const tap = !active.moved && Math.abs(e.clientY - active.y) < 4;
        if (!tap && active.last !== e.clientY)
          current = clamp(active.origin + (active.y - e.clientY) / active.stride);
        const speed = active.speed * Math.exp(-Math.max(0, e.timeStamp - active.when - 12) / 42);
        const delta = tap
          ? Math.round((e.clientY - active.center) / active.stride)
          : reduced.matches
            ? 0
            : Math.min(3, Math.max(-3, (speed * Number(root.dataset.inertia)) / 100));
        active = null;
        root.removeAttribute('data-spinning');
        settle(current + delta);
      });
      function cancel(e) {
        if (!active || (e.pointerId !== undefined && active.id !== e.pointerId)) return;
        root.removeAttribute('data-spinning');
        active = null;
        settle(Number(dial.getAttribute('aria-valuenow')));
      }
      dial.addEventListener('lostpointercapture', cancel);
      dial.addEventListener('pointercancel', cancel);
      dial.addEventListener('blur', cancel);
      dial.addEventListener(
        'wheel',
        (e) => {
          if (e.ctrlKey || e.metaKey || active || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY))
            return;
          const step = Math.sign(e.deltaY);
          if (clamp(goal + step) === goal) {
            wheel = 0;
            return;
          }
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
        if (active && e.key === 'Escape') {
          e.preventDefault();
          cancel(e);
          return;
        }
        const values = {
          ArrowUp: goal + 1,
          ArrowDown: goal - 1,
          ArrowRight: goal + 1,
          ArrowLeft: goal - 1,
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
    tip: 'Premi un formato o trascina il selettore. Puoi usare anche le frecce, Home e Fine.',
    setup: segment,
    markup:
      '<span class="nu-cap">Pack size</span><div class="nu-track" role="group" aria-label="Pack size"><i class="nu-face"></i>' +
      [1, 3, 6, 12]
        .map((n) => '<button type="button" aria-pressed="' + (n === 3) + '">' + n + '</button>')
        .join('') +
      '</div><small role="status">3 units selected</small>',
    css: [
      segments,
      '& .nu-track{width:230px;--nu-speed:var(--nu-travel);font-size:18px;}',
      '& .nu-track button{height:49px;} & .nu-track :is(button,i){border-radius:11px;}'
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
    tip: 'Inserisci da 1 a 999 pezzi e conferma con la spunta o Invio. Esc ripristina la quantità precedente.',
    markup:
      '<span class="nu-cap">Quantity</span><div class="nu-track"><svg class="nu-keypad" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" aria-hidden="true"><path d="M3 3h.01M9 3h.01M15 3h.01M3 9h.01M9 9h.01M15 9h.01M3 15h.01M9 15h.01M15 15h.01"/></svg><input aria-label="Quantity in pieces" type="text" inputmode="none" autocomplete="off" value="12" maxlength="3"><span>pcs</span></div><div class="nu-pad" role="group" aria-label="Numeric keypad" inert><div>' +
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
      '</div></div><small role="status">Enter exact quantity</small>',
    css: [
      '&{width:218px;gap:0;position:relative;}',
      '& .nu-track{display:flex;align-items:center;width:100%;margin-top:8px;height:48px;padding:0 12px;gap:12px;border-radius:12px;transition:box-shadow .24s;}',
      '& .nu-keypad{flex:none;color:#a6a6a9;transition:color .22s,transform var(--nu-unfold) var(--nu-ease);pointer-events:none;}',
      '& input{width:100%;height:100%;font-size:23px;min-width:0;outline:0;caret-color:var(--nu-on-dark);}',
      '& input:focus-visible{outline:none;}',
      '& input::selection{background:var(--nu-accent);color:var(--nu-ink);}',
      '& .nu-track span{font-size:13px;color:#b9b8b5;}',
      '& small{height:25px;padding-top:9px;overflow:hidden;transition:opacity .15s;} &[data-edit] small{height:0;padding:0;opacity:0;} & .nu-cap{line-height:14px;}',
      '& .nu-pad{display:grid;grid-template-rows:0fr;transition:grid-template-rows var(--nu-unfold) var(--nu-ease),opacity .16s;opacity:0;width:100%;}',
      '& .nu-pad div{min-height:0;overflow:hidden;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:1fr;}',
      '& .nu-pad button{height:35px;min-height:0;margin:3px 1.5px 0;background:linear-gradient(175deg,#303034,#242427);box-shadow:inset 0 1px 0 #ffffff0f;border-radius:8px;display:grid;place-items:center;transition:background-color .16s,color .16s,transform .23s var(--nu-ease);font-size:15px;}',
      '& .nu-pad button:focus-visible{outline-offset:-3px;}',
      '& .nu-pad button:not([data-key=check]):is(:active,:focus-visible){color:#121214;background:#eee;}',
      '@media(hover:hover){& .nu-pad button:not([data-key=check]):hover:not(:active):not(:focus-visible){background:#404044;}}',
      '& .nu-pad button:active{transform:translateY(1px) scale(.93);transition-duration:.08s;}',
      '&[data-edit] .nu-pad button{animation:NU_key calc(var(--nu-unfold)*.8) var(--nu-ease) backwards;}',
      '&[data-edit] .nu-pad button:nth-child(n+4){animation-delay:calc(var(--nu-unfold)*.1);} &[data-edit] .nu-pad button:nth-child(n+7){animation-delay:calc(var(--nu-unfold)*.2);} &[data-edit] .nu-pad button:nth-child(n+10){animation-delay:calc(var(--nu-unfold)*.3);}',
      '@keyframes NU_key{from{transform:translateY(-7px) scale(.97);opacity:0;}}',
      '& .nu-pad [data-key="check"]{color:var(--nu-ink);background:var(--nu-accent);outline-color:var(--nu-ink);}',
      '& [data-key="check"][aria-disabled=true]{opacity:.5;}',
      '&[data-edit] .nu-pad{grid-template-rows:1fr;opacity:1;}',
      '&[data-edit] .nu-track{box-shadow:inset 0 0 0 1.5px var(--nu-on-dark);}',
      '&[data-edit] .nu-keypad{color:var(--nu-on-dark);transform:rotate(90deg) scale(.9);}',
      '&:has([aria-invalid=true]) .nu-cap{visibility:hidden;} &:has([aria-invalid=true]) small{color:#ffa493;position:absolute;inset:0 0 auto;opacity:1;height:16px;line-height:14px;padding:0;}',
      '&:has([aria-invalid=true]) .nu-track{box-shadow:inset 0 0 0 1.5px #ffa493;}',
      '@media(pointer:coarse){& .nu-pad button{height:41px;}}'
    ].join('\n'),
    init: function direct(root) {
      const field = root.querySelector('input'),
        pad = root.querySelector('.nu-pad');
      let saved = field.value,
        replaceOnEntry = false;
      const hint = root.querySelector('small');
      function valid() {
        const ok =
          /^\d{1,3}$/.test(field.value) && Number(field.value) >= 1 && Number(field.value) <= 999;
        pad.querySelector('[data-key="check"]').setAttribute('aria-disabled', String(!ok));
        if (ok) clearMessage();
        return ok;
      }
      function clearMessage() {
        field.removeAttribute('aria-invalid');
        if (hint.textContent !== 'Enter exact quantity') hint.textContent = 'Enter exact quantity';
      }
      function open() {
        if (root.hasAttribute('data-edit')) return;
        root.setAttribute('data-edit', '');
        pad.inert = false;
        valid();
        replaceOnEntry = true;
        field.select();
      }
      function finish(cancel = false, leaving = false) {
        if (!root.hasAttribute('data-edit')) return;
        const accepted = !cancel && valid();
        if (!accepted && !cancel && !leaving) {
          hint.textContent = 'Enter 1 to 999';
          field.setAttribute('aria-invalid', 'true');
          field.focus({ preventScroll: true });
          field.select();
          replaceOnEntry = true;
          return;
        }
        const next = accepted ? String(Number(field.value)) : saved;
        clearMessage();
        const changed = next !== saved;
        field.value = saved = next;
        root.removeAttribute('data-edit');
        pad.inert = true;
        if (!leaving && root.contains(document.activeElement)) document.activeElement.blur();
        if (changed)
          root.dispatchEvent(
            new CustomEvent('numen:change', { bubbles: true, detail: { value: Number(next) } })
          );
      }
      field.addEventListener('focus', open);
      field.closest('.nu-track').addEventListener('click', (e) => {
        if (e.target !== field) {
          field.focus({ preventScroll: true });
          open();
        }
      });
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
      function sanitize() {
        replaceOnEntry = false;
        const start = field.selectionStart;
        const text = field.value;
        const clean = text.replace(/\D/g, '').slice(0, 3);
        if (clean !== text) {
          field.value = clean;
          const caret = text.slice(0, start).replace(/\D/g, '').length;
          field.setSelectionRange(caret, caret);
        }
        valid();
      }
      field.addEventListener('input', (e) => {
        if (!e.isComposing) sanitize();
      });
      field.addEventListener('compositionend', sanitize);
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
        valid();
      });
      root.addEventListener('keydown', (e) => {
        if (!e.isComposing && (e.key === 'Escape' || (e.key === 'Enter' && e.target === field))) {
          e.preventDefault();
          finish(e.key === 'Escape');
        }
      });
      root.addEventListener('focusout', (e) => {
        if (!root.contains(e.relatedTarget)) finish(false, true);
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
      '& .nu-stock{width:226px;max-width:100%;position:relative;padding-top:43px;container-type:inline-size;direction:ltr;}',
      '& .nu-stock div{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;}',
      '& i{height:40px;border-radius:6px;background:linear-gradient(#1b1b1e,#252528);box-shadow:inset 0 0 0 1px #454549;overflow:hidden;position:relative;transform-origin:50% 100%;transition:transform .26s cubic-bezier(.27,1.3,.32,1);} & i[data-current]{transform:scaleY(1.075);} & i:after{content:"";position:absolute;inset:auto 25% 4px;height:2px;border-radius:2px;background:var(--nu-accent);opacity:0;transform:scaleX(0);transition:transform .16s,opacity .16s;} & i[data-current]:after{transform:none;opacity:1;}',
      '& i:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#fffefa,#dedddb 60%,#c2c1bf);box-shadow:inset 0 -2px 0 #0001;border-radius:inherit;transform:translateY(102%);transition:transform var(--nu-rise) var(--nu-ease);}',
      '& i[data-filled]:before{transform:none;}',
      '& input{appearance:none;position:absolute;bottom:-4px;left:0;width:100%;height:44px;opacity:0;cursor:ew-resize;touch-action:pan-y pinch-zoom;}',
      '& input::-webkit-slider-thumb{-webkit-appearance:none;width:calc((100cqw - 28px)/8);height:44px;} & input::-moz-range-thumb{width:calc((100cqw - 28px)/8);height:44px;border:0;}',
      '& .nu-stock:focus-within{outline:2px solid var(--nu-on-dark);outline-offset:6px;border-radius:6px;}',
      '& output{display:grid;place-items:center;position:absolute;top:0;width:41px;height:31px;border-radius:8px;left:clamp(0px,calc((var(--amount,5) - .5) * 12.5% - 20px),calc(100% - 41px));transition:transform .24s cubic-bezier(.24,.89,.26,1.08);}',
      '& output:after{content:"";position:absolute;bottom:-3px;background:#d1d0ce;transform:rotate(45deg);width:7px;height:7px;transition:transform .24s cubic-bezier(.24,.89,.26,1.08);} &[data-sliding] output,&[data-sliding] output:after{transition-duration:.08s;} &[data-sliding] i{transition-duration:.11s;}',
      '@supports(width:1cqw){& output{--nu-center:calc((var(--amount,5) - .5)*(100cqw + 4px)/8 - 2px);left:0;transform:translateX(clamp(0px,calc(var(--nu-center) - 20.5px),calc(100cqw - 41px)));} & output:after{transform:translateX(clamp(-8px,calc(var(--nu-center) - 20.5px),0px)) translateX(clamp(0px,calc(var(--nu-center) - 100cqw + 20.5px),8px)) rotate(45deg);}}'
    ].join('\n'),
    init: function stock(root) {
      const field = root.querySelector('input'),
        bars = root.querySelectorAll('i'),
        output = root.querySelector('output'),
        label = root.querySelector('small');
      let shown = 0,
        saved = field.valueAsNumber,
        held;
      function update() {
        const value = field.valueAsNumber;
        if (shown === value) return;
        for (let i = Math.min(value, shown); i < Math.max(value, shown); i++)
          bars[i].toggleAttribute('data-filled', i < value);
        root.style.setProperty('--amount', value);
        if (shown) bars[shown - 1].removeAttribute('data-current');
        bars[value - 1].setAttribute('data-current', '');
        output.value = String(value);
        label.textContent = value + ' selected / ' + field.max + ' available';
        field.setAttribute('aria-valuetext', value + ' of ' + field.max);
        shown = value;
      }
      field.addEventListener('input', update);
      function commit() {
        update();
        if (saved === field.valueAsNumber) return;
        saved = field.valueAsNumber;
        root.dispatchEvent(
          new CustomEvent('numen:change', { bubbles: true, detail: { value: saved } })
        );
      }
      field.addEventListener('pointerdown', (e) => {
        if (e.isPrimary && e.button === 0) {
          held = e.pointerId;
          root.setAttribute('data-sliding', '');
        }
      });
      function end(e) {
        if (held == null || held !== e.pointerId) return;
        held = undefined;
        root.removeAttribute('data-sliding');
        // A WebKit tap can emit input and pointerup without a native change.
        // commit() deduplicates browsers that also dispatch change afterwards.
        if (e.type === 'pointerup') commit();
        else {
          field.value = String(saved);
          update();
        }
      }
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
        field.addEventListener(type, end);
      field.addEventListener('change', () => {
        if (held == null) commit();
      });
      update();
    }
  }),
  quantity({
    id: 'case-unit',
    name: 'Case & Unit',
    tip: 'Passa da pezzi a confezioni con un tocco, un trascinamento o le frecce. La quantità totale resta identica.',
    setup: segment,
    markup:
      '<span class="nu-cap">Order unit</span><div class="nu-track" role="group" aria-label="Unit"><i class="nu-face"></i><button type="button" aria-pressed="true">Pieces</button><button type="button" aria-pressed="false">Cases</button></div><div class="nu-quantity" data-items="24" data-pack="12"><output>24</output><i class="nu-packs" aria-hidden="true"><b></b><b></b></i><span>pcs</span></div><small>24 pieces · 12 per case</small>',
    css: [
      segments,
      '& .nu-track{width:224px;border-radius:14px;--nu-speed:var(--nu-shift);}',
      '& .nu-track button{height:42px;} & .nu-track :is(button,i){border-radius:9px;}',
      '& .nu-quantity{display:grid;grid-template-columns:1fr auto 1fr;width:224px;max-width:100%;padding:0 14px;align-items:center;overflow:hidden;border-radius:12px;height:50px;background:linear-gradient(174deg,#242426,#18181a);box-shadow:inset 0 0 0 1px #38383c;}',
      '& output{font-size:23px;justify-self:start;}',
      '& .nu-packs{display:flex;gap:1px;}',
      '& .nu-packs b{display:grid;place-items:center;position:relative;width:24px;height:18px;border-radius:4px;background:radial-gradient(circle,#cdcdcb 1.15px,transparent 1.45px) left top/6px 6px;transition:transform var(--nu-shift) var(--nu-ease);}',
      '& .nu-packs b:after{content:"";position:absolute;inset:-1px -2px;border-radius:4px;box-shadow:inset 0 0 0 1.8px var(--nu-accent);opacity:0;transform:scale(1.35);transition:transform var(--nu-shift) var(--nu-ease),opacity .24s;}',
      '&[data-cases] .nu-packs b{transform:translateX(-2px) scale(.82);} &[data-cases] .nu-packs b+b{transform:translateX(2px) scale(.82);}',
      '&[data-cases] .nu-packs b:after{opacity:1;transform:none;}',
      '&[data-cases] .nu-packs b+b:after{transition-delay:45ms;}',
      '& .nu-quantity span{font-size:13px;color:#c1bfbe;grid-column:3;justify-self:end;}'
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
      row.querySelector('.nu-packs').hidden = pack !== 12 || total !== 24;
      root.querySelector('small').textContent = total + ' pieces · ' + pack + ' per case';
      options.forEach((key, i) =>
        key.addEventListener('click', () => {
          if (key.getAttribute('aria-pressed') === 'true') return;
          root.style.setProperty('--choice', i);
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
