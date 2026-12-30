import { study, panel, sr, symbol, line } from './factory.mjs';
import { icon } from '../icons.mjs';
const names = [
  ['Lena Park', 'New cover ready', '2m'],
  ['Maya Vale', 'Meet at the studio?', '8m'],
  ['Noah Lin', 'Sent the exports', '1h'],
  ['Isla Fox', 'The proofs look great', '2h'],
  ['Theo Hill', 'Final print approved', '3h'],
  ['Evan Liu', 'One change to review', '5h']
];
export const inbox = study({
  id: 'elastic-inbox',
  name: 'Elastic Inbox',
  gesture: 'drag',
  tip: 'Trascina la maniglia verso il basso. La resistenza aumenta con la distanza. Rilascia per tornare alla lista.',
  markup:
    '<div class="nu-under" aria-hidden="true">' +
    icon('arrow') +
    '</div><div class="nu-list"><button type="button" aria-label="Pull messages"><i></i>Messages</button><ul tabindex="0" aria-label="Messages">' +
    names
      .map(
        ([name, body, time]) =>
          '<li><span aria-hidden="true">' +
          name[0] +
          '</span><div>' +
          name +
          '<small>' +
          body +
          '</small></div><small>' +
          time +
          '</small></li>'
      )
      .join('') +
    '</ul></div>',
  css: [
    panel,
    '&{padding:0;overflow:hidden;background:#151517;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;}',
    '& .nu-under{position:absolute;inset:0 auto auto 50%;transform:translate(-50%,calc(50% * var(--nu-pull,0) - 50%)) rotate(90deg);height:40px;display:grid;place-items:center;opacity:var(--nu-pull,0);color:var(--nu-on-dark);}',
    '& .nu-list{background:#1b1b1e;border-radius:inherit;box-shadow:inset 0 0 0 1px #fff1;transform:translateY(var(--nu-y,0px));transition:transform var(--nu-recoil) cubic-bezier(.15,1.53,.32,1);} &[data-held] .nu-list{cursor:grabbing;transition:none;}',
    '& button{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;touch-action:pan-x pinch-zoom;cursor:inherit;height:45px;width:100%;font-size:13px;font-weight:650;outline-offset:-3px;border-radius:13px;}',
    '& i{height:3px;width:32px;background:#88888e;border-radius:12px;} & button:hover i,&[data-held] i{background:var(--nu-on-dark);}',
    '& ul{margin:0 6px;list-style:none;padding:0 4px 8px;max-height:174px;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#555 transparent;outline-offset:-1px;border-radius:11px;}',
    '& li{display:flex;align-items:center;gap:9px;padding:4px 7px;background:#252529;border-radius:9px;min-height:40px;font-size:12px;line-height:1.26;} & li+li{margin-top:4px;}',
    '& li span{background:color-mix(in srgb,var(--nu-accent) 32%,#222);box-shadow:inset 0 0 0 1px #fff1;border-radius:50%;height:28px;width:28px;display:grid;place-items:center;flex:none;color:white;}',
    '& li:nth-child(even) span{background:#3d4658;} & li:nth-child(3n) span{background:#2c4944;}',
    '& li>small{margin-left:auto;font-size:10px;} & li div{min-width:0;} & small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
  ],
  init: function elastic(root) {
    const list = root.querySelector('ul'),
      grip = root.querySelector('button');
    const quiet = matchMedia('(prefers-reduced-motion: reduce)');
    let hold,
      frame = 0,
      skip = false,
      timer;
    function position(y) {
      const limit = Number(root.dataset.travel);
      const amount = quiet.matches ? 0 : limit * (1 - Math.exp((-Math.max(0, y) * 0.62) / limit));
      root.style.setProperty('--nu-y', amount.toFixed(2) + 'px');
      root.style.setProperty('--nu-pull', Math.min(1, amount / 34));
    }
    function end() {
      cancelAnimationFrame(frame);
      frame = 0;
      hold = null;
      root.removeAttribute('data-held');
      window.removeEventListener('blur', end);
      window.removeEventListener('keydown', escape, true);
      position(0);
    }
    function escape(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        skip = true;
        end();
      }
    }
    root.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || hold) return;
      // Leave native list and page scrolling available to touch users.
      if (!grip.contains(e.target) && (list.scrollTop > 0 || e.pointerType !== 'mouse')) return;
      clearTimeout(timer);
      skip = false;
      hold = { id: e.pointerId, y: e.clientY, dy: 0 };
      if (e.isTrusted) (grip.contains(e.target) ? grip : root).setPointerCapture(e.pointerId);
      window.addEventListener('keydown', escape, true);
      window.addEventListener('blur', end);
    });
    root.addEventListener(
      'pointermove',
      (e) => {
        if (hold?.id !== e.pointerId) return;
        hold.dy = e.clientY - hold.y;
        if (!skip && Math.abs(hold.dy) < 4) return;
        skip = true;
        root.setAttribute('data-held', '');
        if (!frame)
          frame = requestAnimationFrame(() => {
            frame = 0;
            if (hold) position(hold.dy);
          });
      },
      { passive: true }
    );
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      root.addEventListener(type, (e) => {
        if (hold?.id === e.pointerId) end();
      });
    grip.addEventListener('click', (e) => {
      if (skip && e.detail) {
        skip = false;
        return;
      }
      clearTimeout(timer);
      position(135);
      timer = setTimeout(end, 365);
    });
  }
});

const tracks = [
  ['Pulse', 'Motion', '0:24'],
  ['Grid', 'Layout', '0:42'],
  ['Focal', 'Motion', '1:12'],
  ['Studio', 'Color', '1:52'],
  ['Orbit', 'Motion', '2:10'],
  ['Coda', 'Sound', '2:46']
];
export const cascade = study({
  id: 'list-cascade',
  name: 'List Cascade',
  tip: 'Passa da All a Motion per filtrare la lista. Le righe arrivano in sequenza e cambiano direzione al ritorno.',
  markup:
    '<div><b>Timeline</b><button type="button" aria-pressed="true">All</button><button type="button" aria-pressed="false">Motion</button></div><ul>' +
    tracks
      .map(
        ([title, type, time]) =>
          '<li data-type="' +
          type +
          '"><i aria-hidden="true"></i>' +
          title +
          '<small>' +
          time +
          '</small></li>'
      )
      .join('') +
    '</ul>',
  css: [
    panel,
    '&{height:226px;padding:8px 11px;} &>div{display:flex;align-items:center;gap:3px;margin-bottom:6px;} & b{margin-right:auto;margin-left:4px;font-weight:650;} & button{font-size:11px;min-width:36px;padding:0 9px;border-radius:20px;height:29px;color:#c5c6cb;}',
    '& button[aria-pressed=true]{color:var(--nu-ink);background:var(--nu-accent);}',
    '& ul{margin:0;padding:0;list-style:none;display:grid;gap:4px;} & li{display:flex;align-items:center;gap:8px;padding:0 9px;height:25px;border-radius:7px;background:#10101480;font-size:12px;}',
    '& small{margin-left:auto;font-family:ui-monospace,monospace;font-variant-numeric:tabular-nums;} & i{width:7px;height:7px;background:var(--nu-on-dark);border-radius:50%;box-shadow:0 0 0 3px color-mix(in srgb,var(--nu-accent) 12%,transparent);}',
    '& li:nth-child(even) i{background:#aaabb6;box-shadow:none;border-radius:2px;transform:rotate(45deg);}'
  ],
  init: function cascade(root) {
    const keys = Array.from(root.querySelectorAll('button')),
      rows = Array.from(root.querySelectorAll('li'));
    const quiet = matchMedia('(prefers-reduced-motion: reduce)');
    keys.forEach((key, i) =>
      key.addEventListener('click', () => {
        for (const k of keys) k.setAttribute('aria-pressed', String(k === key));
        const duration = Number(root.dataset.entry);
        let index = 0;
        for (const row of rows) {
          row.getAnimations().forEach((animation) => animation.cancel());
          row.hidden = !!i && row.dataset.type !== key.textContent;
          if (row.hidden) continue;
          if (!quiet.matches)
            row.animate(
              [
                { opacity: 0, transform: 'translate(' + (i ? 10 : -10) + 'px,5px) scale(.98)' },
                { opacity: 1, transform: 'none' }
              ],
              {
                delay: index * Number(root.dataset.lag),
                duration,
                easing: 'cubic-bezier(.17,.8,.24,1)',
                fill: 'backwards'
              }
            );
          index++;
        }
        root.dispatchEvent(
          new CustomEvent('numen:filter', {
            bubbles: true,
            detail: { filter: key.textContent, count: index }
          })
        );
      })
    );
  }
});

export const stack = study({
  id: 'toast-stack',
  name: 'Toast Stack',
  gesture: 'drag',
  tip: 'Trascina una notifica a destra o sinistra. Un gesto veloce basta per scartarla. Puoi usare anche la croce o le frecce.',
  markup:
    '<div class="nu-deck" aria-label="Notifications" role="group">' +
    [
      ['check', 'Changes saved', 'Workspace · Now'],
      ['sparkle', 'Review approved', 'Studio team · 1m'],
      ['mail', 'New invitation', 'Atelier · 2m']
    ]
      .map(
        ([sym, title, time], i) =>
          '<div class="nu-item" style="--level:' +
          i +
          '"' +
          (i ? ' inert' : '') +
          '><i>' +
          icon(sym) +
          '</i><span>' +
          title +
          '<small>' +
          time +
          '</small></span><button type="button" aria-label="Dismiss ' +
          title +
          '">' +
          icon('close') +
          '</button></div>'
      )
      .join('') +
    '</div>' +
    '<button type="button" class="nu-restore" hidden>' +
    icon('arrow') +
    ' Replay</button><span class="nu-sr" role="status"></span>',
  css: [
    sr,
    '&{width:min(270px,100%);height:126px;display:grid;overflow:clip;align-items:center;user-select:none;-webkit-user-select:none;touch-action:pan-y pinch-zoom;}',
    '& .nu-deck{position:absolute;inset:20px 10px auto;height:77px;}',
    '& .nu-item{display:flex;gap:10px;align-items:center;position:absolute;inset:0;background:linear-gradient(152deg,#302f33,#1f1f22);border-radius:14px;box-shadow:inset 0 0 0 1px #ffffff20,0 4px 8px #0005;padding:10px 6px 10px 13px;font-size:13px;letter-spacing:-.02em;cursor:grab;z-index:calc(4 - var(--level));transform:translate(var(--nu-x,0px),calc(12px * var(--level))) scale(calc(1 - var(--level)*.077)) rotate(var(--nu-angle,0deg));transition:transform var(--nu-spring) cubic-bezier(.16,1.25,.25,1),opacity .26s;opacity:calc(1 - var(--level)*.2);}',
    '& .nu-item[data-drag]{cursor:grabbing;transition:none;} & .nu-item[data-out]{transition:transform .28s var(--nu-ease),opacity .24s;opacity:0;}',
    '& small{font-size:11px;line-height:1.5;display:block;margin-top:3px;color:#b9b9be;font-weight:500;}',
    '& i{width:31px;height:31px;display:grid;place-items:center;color:var(--nu-on-dark);background:#161619;box-shadow:inset 0 0 0 1px #ffffff12;border-radius:50%;flex:none;} & i svg{width:16px;}',
    '& .nu-item button{margin-left:auto;display:grid;place-items:center;width:34px;height:38px;border-radius:8px;color:#c5c6cb;flex:none;outline-offset:1px;} & .nu-item button:hover{background:#fff1;} & button svg{width:15px;}',
    '& .nu-restore{position:relative;display:flex;align-items:center;gap:6px;padding:12px 18px;font-size:13px;border-radius:32px;box-shadow:inset 0 0 0 1px #ffffff38;} & .nu-restore svg{transform:rotate(-180deg);}'
  ],
  init: function toast(root) {
    const deck = root.querySelector('.nu-deck'),
      cards = Array.from(deck.children),
      reset = root.querySelector('.nu-restore'),
      info = root.querySelector('[role=status]');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0,
      hold,
      frame = 0;
    const current = () => cards[index];
    function advance(direction) {
      const card = current();
      if (!card) return;
      const focused = card.contains(document.activeElement);
      card.inert = true;
      card.setAttribute('data-out', '');
      card.style.setProperty('--nu-x', direction * 126 + '%');
      card.style.setProperty('--nu-angle', direction * 11 + 'deg');
      index++;
      cards.slice(index).forEach((item, i) => {
        item.inert = i !== 0;
        item.style.setProperty('--level', i);
      });
      reset.hidden = index !== cards.length;
      info.textContent = current()
        ? current().querySelector('span').firstChild.textContent
        : 'No more notifications';
      if (focused && !root.inert)
        (current()?.querySelector('button') || reset).focus({ preventScroll: true });
      root.dispatchEvent(
        new CustomEvent('numen:dismiss', {
          bubbles: true,
          detail: { index: index - 1, remaining: cards.length - index }
        })
      );
    }
    function release(e) {
      if (!hold || (e.pointerId != null && e.pointerId !== hold.id)) return;
      const card = hold.card;
      window.removeEventListener('blur', release);
      window.removeEventListener('keydown', escape, true);
      card.removeAttribute('data-drag');
      cancelAnimationFrame(frame);
      frame = 0;
      card.style.removeProperty('--nu-angle');
      card.style.removeProperty('--nu-x');
      const dx = e.clientX - hold.start;
      const fast = Math.abs(dx) > 12 && e.timeStamp - hold.time < 85 && Math.abs(hold.speed) > 0.52;
      const far = Math.abs(dx) > (hold.width * Number(root.dataset.threshold)) / 100;
      hold = null;
      if (e.type === 'pointerup' && (far || fast)) advance(Math.sign(dx));
    }
    function escape(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        release(e);
      }
    }
    deck.addEventListener('pointerdown', (e) => {
      if (
        hold ||
        !e.isPrimary ||
        e.button !== 0 ||
        !current()?.contains(e.target) ||
        e.target.closest('button')
      )
        return;
      const card = current();
      hold = {
        card,
        id: e.pointerId,
        start: e.clientX,
        last: e.clientX,
        speed: 0,
        time: e.timeStamp,
        width: card.getBoundingClientRect().width
      };
      if (e.isTrusted) card.setPointerCapture(e.pointerId);
      window.addEventListener('blur', release);
      window.addEventListener('keydown', escape, true);
      card.setAttribute('data-drag', '');
    });
    deck.addEventListener(
      'pointermove',
      (e) => {
        if (hold?.id !== e.pointerId) return;
        hold.speed = (e.clientX - hold.last) / Math.max(1, e.timeStamp - hold.time);
        hold.last = e.clientX;
        hold.time = e.timeStamp;
        if (!frame)
          frame = requestAnimationFrame(() => {
            frame = 0;
            if (!hold) return;
            const dx = hold.last - hold.start;
            hold.card.style.setProperty('--nu-x', dx + 'px');
            if (!reduce.matches)
              hold.card.style.setProperty('--nu-angle', Math.tanh(dx / hold.width) * 9 + 'deg');
          });
      },
      { passive: true }
    );
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      deck.addEventListener(event, release);
    deck.addEventListener('click', (e) => {
      if (!hold && current()?.contains(e.target) && e.target.closest('button')) advance(1);
    });
    deck.addEventListener('keydown', (e) => {
      if (!hold && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        advance(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
    reset.addEventListener('click', () => {
      index = 0;
      reset.hidden = true;
      cards.forEach((card, i) => {
        card.style.setProperty('--level', i);
        card.inert = i !== 0;
        card.removeAttribute('data-out');
        card.style.removeProperty('--nu-x');
        card.style.removeProperty('--nu-angle');
      });
      info.textContent = 'Three notifications';
      if (!root.inert) current().querySelector('button').focus({ preventScroll: true });
    });
  }
});

export const undo = study({
  id: 'undo-ring',
  name: 'Undo Countdown',
  tip: 'Rimuovi un file di esempio. Hai qualche secondo per annullare. L’anello e il tempo residuo seguono la stessa scadenza.',
  markup:
    '<div class="nu-title">Recent files<button type="button" aria-label="Restore example files" hidden>' +
    symbol(line('M4 10a8 8 0 1 1 1.6 7m-2-12v6h6')) +
    '</button></div><ul>' +
    ['Session.pdf', 'Guidelines.fig', 'Cover.svg']
      .map(
        (name, i) =>
          '<li><span>' +
          ['PDF', 'FIG', 'SVG'][i] +
          '</span>' +
          name +
          '<button type="button" aria-label="Remove ' +
          name +
          '">' +
          icon('bin') +
          icon('lid') +
          '</button></li>'
      )
      .join('') +
    '</ul><div class="nu-bar" hidden><span aria-hidden="true"><svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="13" pathLength="1"/></svg><b></b></span>File removed<button type="button">Undo</button></div><span class="nu-sr" role="status"></span>',
  css: [
    panel,
    sr,
    '&{height:192px;padding:8px 11px;} & .nu-title{display:flex;align-items:center;justify-content:space-between;font-size:12px;padding:0 6px;height:31px;}',
    '& ul{margin:0;padding:0;list-style:none;} & li{display:flex;gap:8px;align-items:center;background:#1212149c;padding:0 4px 0 9px;border-radius:8px;height:40px;margin-bottom:4px;font-size:12px;} & li span{color:var(--nu-on-dark);font:500 10px/1 ui-monospace,monospace;}',
    '& :is(.nu-title,li) button{display:grid;place-items:center;margin-left:auto;width:33px;height:30px;border-radius:7px;color:#c5c6cb;} & button:hover{color:var(--nu-on-dark);} & button svg{grid-area:1/1;width:15px;height:15px;}',
    '& .nu-bar{position:absolute;inset:auto 10px 9px;height:50px;display:flex;align-items:center;gap:9px;padding:0 7px;background:#101012;border-radius:11px;font-size:12px;animation:NU_enter .3s var(--nu-ease);} @keyframes NU_enter{from{transform:translateY(7px);opacity:0;}}',
    '& .nu-bar span{display:grid;place-items:center;} & .nu-bar :is(b,svg){grid-area:1/1;} & .nu-bar svg{transform:rotate(-90deg);} & circle:first-child{color:#39393d;} & circle+circle{color:var(--nu-on-dark);stroke-linecap:round;stroke-dasharray:1;}',
    '& .nu-bar button{margin-left:auto;background:var(--nu-accent);color:var(--nu-ink);padding:0 12px;height:34px;border-radius:8px;}'
  ],
  init: function undo(root) {
    const files = Array.from(root.querySelectorAll('li')),
      notice = root.querySelector('[role=status]'),
      bar = root.querySelector('.nu-bar');
    const reset = root.querySelector('.nu-title button'),
      restore = bar.querySelector('button'),
      digit = bar.querySelector('b'),
      arc = bar.querySelector('circle+circle');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let pending, alarm;
    function close(back) {
      if (!pending) return;
      const { row, expires, ring } = pending;
      const undo = back && performance.now() < expires;
      const focus = bar.contains(document.activeElement);
      pending = null;
      clearTimeout(alarm);
      ring?.cancel();
      row.hidden = !undo;
      bar.hidden = true;
      reset.hidden = files.every((file) => !file.hidden);
      notice.textContent = undo ? 'File restored' : 'Undo expired';
      if (undo && !reduced.matches)
        row.animate(
          [
            { opacity: 0, transform: 'translateY(-5px)' },
            { opacity: 1, transform: 'none' }
          ],
          { duration: 280, easing: 'ease-out' }
        );
      if (focus && !root.inert)
        (undo ? row.querySelector('button') : reset).focus({ preventScroll: true });
    }
    function update() {
      if (!pending) return;
      const remaining = pending.expires - performance.now();
      if (remaining <= 0) return close(false);
      const second = Math.ceil(remaining / 1000);
      digit.textContent = second;
      if (!pending.ring) arc.style.strokeDashoffset = 1 - remaining / pending.duration;
      alarm = setTimeout(update, Math.max(1, remaining - (second - 1) * 1000 + 1));
    }
    files.forEach((row) =>
      row.querySelector('button').addEventListener('click', (e) => {
        if (row.hidden) return;
        close(false);
        const duration = Number(root.dataset.seconds) * 1000;
        const focus = document.activeElement === e.currentTarget;
        row.hidden = true;
        bar.hidden = false;
        const expires = performance.now() + duration;
        const ring = reduced.matches
          ? null
          : arc.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], {
              duration,
              fill: 'forwards'
            });
        pending = { row, expires, ring, duration };
        notice.textContent = 'File removed. Undo available for ' + duration / 1000 + ' seconds.';
        if (focus && !root.inert) restore.focus({ preventScroll: true });
        update();
      })
    );
    restore.addEventListener('click', () => close(true));
    reset.addEventListener('click', () => {
      close(false);
      for (const file of files) file.hidden = false;
      reset.hidden = true;
      notice.textContent = 'Example files restored';
      if (!root.inert) files[0].querySelector('button').focus({ preventScroll: true });
    });
  }
});
