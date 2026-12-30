import { study, symbol, line, panel } from './factory.mjs';
import { icon } from '../icons.mjs';

export const glide = study({
  id: 'tab-glide',
  name: 'Tab Pill Glide',
  gesture: 'click',
  tip: 'Scegli una voce lontana. Il bordo anteriore parte subito, quello posteriore lo raggiunge con un lieve ritardo.',
  markup:
    '<div role="group" aria-label="Project phase"><i aria-hidden="true"></i>' +
    ['Design', 'Motion', 'Code', 'Ship']
      .map((v, i) => '<button type="button" aria-pressed="' + (i === 0) + '">' + v + '</button>')
      .join('') +
    '</div>',
  css: [
    '&{display:block;width:min(274px,100%);place-items:normal;}',
    '& div{display:flex;position:relative;background:linear-gradient(180deg,#131314,#1d1d1f);box-shadow:inset 0 0 0 1px #ffffff20,inset 0 3px 8px #0006,0 1px 1px #ffffff0f;border-radius:32px;padding:5px;}',
    '& button{position:relative;min-width:0;flex:1;height:42px;font-size:12px;letter-spacing:-.02em;color:#bebec4;transition:color calc(var(--nu-glide)*.6);border-radius:26px;}',
    '& button[aria-pressed=true]{color:white;} & button:focus-visible{outline-offset:0;}',
    '& i{position:absolute;inset:5px calc(5px + (100% - 10px)*(1 - var(--nu-end,.25))) 5px calc(5px + (100% - 10px)*var(--nu-start,0));border-radius:22px;border:1px solid color-mix(in srgb,var(--nu-accent) 48%,transparent);background:linear-gradient(165deg,color-mix(in srgb,var(--nu-accent) 21%,#1b1b1e),color-mix(in srgb,var(--nu-accent) 10%,#141416));box-shadow:inset 0 1px 1px #fff2,0 2px 6px #0004;transition-property:left,right;transition-duration:var(--nu-glide);transition-timing-function:cubic-bezier(.27,.93,.3,1.02);transition-delay:var(--nu-lag),0ms;}',
    '&[data-back] i{transition-delay:0ms,var(--nu-lag);}'
  ],
  init: function glide(root) {
    const buttons = Array.from(root.querySelectorAll('button'));
    let current = 0;
    buttons.forEach((b, index) =>
      b.addEventListener('click', () => {
        if (index === current) return;
        root.toggleAttribute('data-back', index < current);
        buttons[current].setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-pressed', 'true');
        current = index;
        root.style.setProperty('--nu-start', index / buttons.length);
        root.style.setProperty('--nu-end', (index + 1) / buttons.length);
        root.dispatchEvent(
          new CustomEvent('numen:select', { bubbles: true, detail: { index, label: b.textContent } })
        );
      })
    );
    root.addEventListener('keydown', (e) => {
      const index = buttons.indexOf(e.target);
      if (index === -1 || e.altKey || e.ctrlKey || e.metaKey) return;
      const move = {
        ArrowRight: (index + 1) % buttons.length,
        ArrowLeft: (index + buttons.length - 1) % buttons.length,
        Home: 0,
        End: buttons.length - 1
      };
      if (!Object.hasOwn(move, e.key)) return;
      e.preventDefault();
      const next = buttons[move[e.key]];
      next.focus({ preventScroll: true });
      next.click();
    });
  }
});

const dots =
  '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>';
export const origin = study({
  id: 'origin-menu',
  name: 'Origin Menu',
  gesture: 'menu',
  tip: 'Apri il menu dai due angoli. Le azioni compaiono dal punto di contatto. Con le frecce scegli una voce, con Esc richiudi.',
  markup:
    '<button type="button" aria-label="Layer options" aria-haspopup="menu" aria-expanded="false">' +
    symbol(dots) +
    '</button><button type="button" aria-label="More actions" aria-haspopup="menu" aria-expanded="false">' +
    icon('plus') +
    '</button><span role="status">Layers</span><div role="menu" aria-label="Layer actions" inert><button role="menuitem" type="button" tabindex="-1">' +
    symbol(line('m5 15 11-11 4 4L9 19l-5 1ZM13 7l4 4')) +
    'Rename</button><button role="menuitem" type="button" tabindex="-1">' +
    icon('copy') +
    'Duplicate</button><button role="menuitem" type="button" tabindex="-1">' +
    icon('link') +
    'Link layer</button></div>',
  css: [
    panel,
    '&{height:184px;background:radial-gradient(#39393e .8px,transparent 1px) 0 0 / 13px 13px,#161618;}',
    '&>button{position:absolute;top:8px;left:8px;width:40px;height:40px;background:linear-gradient(150deg,#353539,#27272a);box-shadow:0 2px 4px #0004,inset 0 0 0 1px #fff2;display:grid;place-items:center;border-radius:11px;} &>button+button{inset:auto 8px 8px auto;}',
    '&>button[aria-expanded=true]{color:var(--nu-on-dark);box-shadow:inset 0 0 0 1px var(--nu-accent);}',
    '&>button svg{width:18px;height:18px;} &>span{position:absolute;inset:50% auto auto 50%;transform:translate(-50%,-50%);font:500 11px/1 ui-monospace,monospace;color:#aaa9b1;background:#161618;padding:6px;white-space:nowrap;}',
    '& [role=menu]{position:absolute;inset:46px auto auto 43px;display:grid;width:min(149px,calc(100% - 58px));padding:5px;border-radius:13px;background:linear-gradient(145deg,#313134,#242426);box-shadow:inset 0 0 0 1px #ffffff1f,0 5px 16px #0006;transition:opacity .15s,transform var(--nu-pop) cubic-bezier(.17,1.23,.26,1);transform-origin:var(--nu-x,0) var(--nu-y,0);}',
    '&[data-end] [role=menu]{inset:auto 43px 46px auto;} & [role=menu][inert]{pointer-events:none;opacity:0;transform:scale(.3);transition-duration:.13s,.2s;}',
    '& [role=menuitem]{display:flex;align-items:center;gap:8px;padding:0 10px;height:36px;border-radius:8px;font-size:12px;} & [role=menuitem] svg{width:15px;height:15px;color:var(--nu-on-dark);}& [role=menuitem]:is(:focus-visible,:hover){background:#ffffff10;outline-offset:-1px;}'
  ],
  init: function origin(root) {
    const triggers = Array.from(root.querySelectorAll('[aria-haspopup]'));
    const menu = root.querySelector('[role=menu]'),
      items = Array.from(menu.querySelectorAll('button'));
    let from;
    function outside(e) {
      if (!root.contains(e.target)) dismiss(false);
    }
    function dismiss(focus = true) {
      if (!from) return;
      const key = from;
      from = null;
      document.removeEventListener('pointerdown', outside, true);
      key.setAttribute('aria-expanded', 'false');
      menu.inert = true;
      if (focus) key.focus({ preventScroll: true });
    }
    function show(button, event, last = false) {
      if (from === button) return dismiss();
      dismiss(false);
      from = button;
      const end = button === triggers[1];
      root.toggleAttribute('data-end', end);
      button.setAttribute('aria-expanded', 'true');
      const bounds = root.getBoundingClientRect();
      const x = event.detail ? event.clientX - bounds.left : end ? bounds.width - 28 : 28;
      const y = event.detail ? event.clientY - bounds.top : end ? bounds.height - 28 : 28;
      menu.style.setProperty('--nu-x', x - menu.offsetLeft + 'px');
      menu.style.setProperty('--nu-y', y - menu.offsetTop + 'px');
      menu.inert = false;
      if (!root.inert) {
        document.addEventListener('pointerdown', outside, true);
        items[last ? items.length - 1 : 0].focus({ preventScroll: true });
      }
    }
    for (const key of triggers) {
      key.addEventListener('click', (e) => show(key, e));
      key.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          show(key, e, e.key === 'ArrowUp');
        }
      });
    }
    root.addEventListener('focusout', (e) => {
      if (from && !root.contains(e.relatedTarget)) dismiss(false);
    });
    root.addEventListener('keydown', (e) => {
      if (!from) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        return dismiss();
      }
      const index = items.indexOf(e.target);
      if (index < 0) return;
      const target = {
        Home: 0,
        End: items.length - 1,
        ArrowDown: (index + 1) % items.length,
        ArrowUp: (index + items.length - 1) % items.length
      };
      if (!Object.hasOwn(target, e.key)) return;
      e.preventDefault();
      items[target[e.key]].focus({ preventScroll: true });
    });
    items.forEach((item) =>
      item.addEventListener('click', () => {
        const action = item.textContent.trim();
        root.querySelector('[role=status]').textContent = action;
        dismiss();
        root.dispatchEvent(new CustomEvent('numen:action', { bubbles: true, detail: { action } }));
      })
    );
  }
});

export const search = study({
  id: 'search-rail',
  name: 'Search Rail',
  gesture: 'type',
  tip: 'Apri la lente per fare spazio alla ricerca. Scrivi e premi Invio. Esc riporta al menu senza cambiare la voce attiva.',
  markup:
    '<div role="search" aria-label="Library"><i aria-hidden="true">' +
    icon('sparkle') +
    '</i><div class="nu-tools" role="group" aria-label="Section">' +
    ['Docs', 'Motion', 'Keys']
      .map((v, i) => '<button type="button" aria-pressed="' + !i + '">' + v + '</button>')
      .join('') +
    '</div><input aria-label="Search library" type="text" placeholder="Search…" maxlength="80" autocomplete="off" inert><button aria-label="Open search" type="button" aria-expanded="false">' +
    icon('search') +
    icon('close') +
    '</button></div><small role="status"></small>',
  css: [
    '&{display:block;place-items:normal;width:min(280px,100%);}',
    '& [role=search]{height:58px;background:linear-gradient(165deg,#26262a,#19191c);box-shadow:inset 0 0 0 1px #ffffff20,0 4px 13px #0002;padding:8px;display:flex;align-items:center;gap:5px;position:relative;overflow:hidden;border-radius:15px;}',
    '& i{display:grid;place-items:center;background:var(--nu-accent);color:var(--nu-ink);width:29px;height:29px;flex-shrink:0;border-radius:9px;} & i svg{width:17px;}',
    '& button{min-height:36px;border-radius:7px;outline-offset:0;} & .nu-tools{display:flex;flex:1;align-items:center;justify-content:space-evenly;transition:opacity calc(var(--nu-expand)*.6),transform var(--nu-expand) var(--nu-ease);}',
    '& .nu-tools button{font:550 12px system-ui,sans-serif;color:#c5c6cb;padding:0 4px;} & .nu-tools button[aria-pressed=true]{color:var(--nu-on-dark);}',
    '& [aria-expanded]{display:grid;place-items:center;border-radius:50%;width:36px;flex:none;background:#ffffff0b;margin-left:auto;} & [aria-expanded] svg{grid-area:1/1;transition:opacity .2s,transform var(--nu-expand) var(--nu-ease);}',
    '& [aria-expanded=true] .nu-search,& [aria-expanded=false] .nu-close{opacity:0;transform:rotate(-60deg) scale(.5);}',
    '& input{position:absolute;inset:9px 49px 9px auto;width:calc(100% - 94px);font-size:16px;opacity:0;background:#101012;border-radius:10px;padding:0 10px;transform:translateX(15px);clip-path:inset(0 0 0 99% round 9px);transition:clip-path var(--nu-expand) var(--nu-ease),transform var(--nu-expand) var(--nu-ease),opacity .15s;} ',
    '&[data-open] .nu-tools{opacity:0;transform:translateX(-22px);} &[data-open] input{opacity:1;transform:none;clip-path:inset(0 round 9px);} & input:focus{outline:none;box-shadow:inset 0 0 0 1px var(--nu-on-dark);}',
    '& small{position:absolute;top:calc(100% + 6px);left:6px;right:6px;font-size:11px;color:#b9b9be;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}'
  ],
  init: function search(root) {
    const key = root.querySelector('[aria-expanded]'),
      input = root.querySelector('input'),
      tools = root.querySelector('[role=group]'),
      label = root.querySelector('[role=status]');
    let opened = false;
    function toggle(show) {
      opened = show;
      root.toggleAttribute('data-open', show);
      key.setAttribute('aria-expanded', String(show));
      key.setAttribute('aria-label', show ? 'Close search' : 'Open search');
      input.inert = !show;
      tools.inert = show;
      if (root.inert) return;
      if (show) {
        label.textContent = '';
        input.focus({ preventScroll: true });
        input.select();
      } else key.focus({ preventScroll: true });
    }
    key.addEventListener('click', () => toggle(!opened));
    tools.addEventListener('click', (e) => {
      if (!e.target.matches('button')) return;
      for (const b of tools.querySelectorAll('button'))
        b.setAttribute('aria-pressed', String(b === e.target));
      label.textContent = '';
      root.dispatchEvent(
        new CustomEvent('numen:select', { bubbles: true, detail: { label: e.target.textContent } })
      );
    });
    root.addEventListener('keydown', (e) => {
      if (e.isComposing || !opened) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        toggle(false);
      }
      if (e.key === 'Enter' && e.target === input) {
        e.preventDefault();
        const query = input.value.trim();
        if (!query) return;
        label.textContent = 'Search · ' + query;
        toggle(false);
        root.dispatchEvent(new CustomEvent('numen:search', { bubbles: true, detail: { query } }));
      }
    });
  }
});

export const tabs = study({
  id: 'directional-tabs',
  name: 'Directional Tabs',
  gesture: 'click',
  tip: 'Passa tra riepilogo, metriche e preferenze. I pannelli entrano dal lato della scheda scelta, anche con le frecce.',
  markup:
    '<div role="tablist" aria-label="Status">' +
    ['Overview', 'Metrics', 'Settings']
      .map(
        (name, i) =>
          '<button type="button" role="tab" aria-selected="' +
          !i +
          '" tabindex="' +
          (i ? -1 : 0) +
          '">' +
          name +
          '</button>'
      )
      .join('') +
    '<i></i></div>' +
    '<section role="tabpanel" tabindex="0"><div class="nu-metrics"><span>Uptime<b>99.98%</b></span><span>Latency<b>14 ms</b></span></div><small>All regions online</small></section>' +
    '<section role="tabpanel" tabindex="0" hidden><div class="nu-rate">Requests <b>2.4k</b></div><svg viewBox="0 0 220 65" width="220" height="65" aria-label="Requests increased in the last hour" role="img"><path fill="none" stroke="#fff1" d="M0 5H220M0 30H220M0 55H220"/><path stroke-width="2.4" fill="none" stroke="currentColor" d="M0 55C20 52 24 31 44 31S76 44 93 41 110 21 128 23 152 39 166 32 190 6 216 6"/><circle cx="216" cy="6" r="3" fill="currentColor"/></svg></section>' +
    '<section role="tabpanel" hidden>' +
    ['Email alerts', 'Weekly digest', 'Quiet hours']
      .map(
        (v, i) =>
          '<label>' +
          v +
          '<input type="checkbox" role="switch"' +
          (i !== 2 ? ' checked' : '') +
          '></label>'
      )
      .join('') +
    '</section>',
  css: [
    panel,
    '&{overflow:hidden;padding:0 12px 12px;height:176px;}',
    '& [role=tablist]{position:relative;display:flex;border-bottom:1px solid #ffffff20;}',
    '& [role=tab]{flex:1;color:#bbbcc2;height:43px;letter-spacing:-.01em;font-size:12px;border-radius:6px;outline-offset:-3px;transition:color .18s;} & [aria-selected=true]{color:#fff;}',
    '& i{position:absolute;inset:auto 0 0;width:calc(100% / 3);height:2px;background:var(--nu-accent);pointer-events:none;transform:translateX(calc(100% * var(--nu-tab,0)));transition:transform var(--nu-slide) var(--nu-ease);}',
    '& section{position:absolute;inset:53px 12px 11px;display:grid;align-content:space-evenly;outline-offset:1px;border-radius:9px;}',
    '& .nu-metrics{display:flex;gap:7px;} & .nu-metrics span{display:grid;gap:5px;flex:1;font-size:11px;color:#c1c1c7;background:#141416;border-radius:10px;padding:9px 10px;}',
    '& b{font-size:17px;font-weight:650;color:var(--nu-light);} & .nu-metrics span:first-child b,& svg{color:var(--nu-on-dark);}',
    '& small{display:flex;gap:7px;align-items:center;padding:2px 6px;} & small:before{content:"";background:var(--nu-on-dark);width:6px;height:6px;border-radius:50%;}',
    '& .nu-rate,& label{display:flex;align-items:center;justify-content:space-between;font-size:12px;padding:0 5px;} & svg{max-width:100%;margin:auto;}',
    '& label{height:36px;cursor:pointer;} & input{appearance:none;display:block;width:32px;height:19px;border-radius:12px;background:#525257;padding:3px;cursor:pointer;transition:background .18s;}',
    '& input:checked{background:var(--nu-accent);} & input:before{content:"";display:block;width:13px;height:13px;border-radius:50%;background:white;transition:transform .28s var(--nu-ease);}',
    '& input:checked:before{transform:translateX(13px);background:var(--nu-ink);}'
  ],
  init: function tabs(root) {
    const keys = Array.from(root.querySelectorAll('[role=tab]')),
      panels = Array.from(root.querySelectorAll('[role=tabpanel]'));
    const uid = 'nu-view-' + Math.random().toString(36).slice(2);
    let active = 0,
      leaving,
      enter;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    function select(i) {
      if (i === active) return;
      const last = active,
        dir = Math.sign(i - last);
      active = i;
      enter?.cancel();
      leaving?.cancel();
      keys[last].setAttribute('aria-selected', 'false');
      keys[last].tabIndex = -1;
      keys[i].setAttribute('aria-selected', 'true');
      keys[i].tabIndex = 0;
      root.style.setProperty('--nu-tab', i);
      panels.forEach((p, j) => {
        p.hidden = i !== j;
        p.inert = i !== j;
      });
      if (!reduce.matches) {
        const from = panels[last],
          to = panels[i];
        from.hidden = false;
        const timing = {
          duration: parseFloat(getComputedStyle(root).getPropertyValue('--nu-slide')),
          easing: 'cubic-bezier(.2,.8,.2,1)'
        };
        leaving = from.animate(
          [
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform: 'translateX(' + -dir * 49 + '%)' }
          ],
          timing
        );
        leaving.onfinish = () => {
          if (from.inert) from.hidden = true;
        };
        enter = to.animate(
          [
            { opacity: 0, transform: 'translateX(' + dir * 59 + '%)' },
            { opacity: 1, transform: 'none' }
          ],
          timing
        );
      }
      root.dispatchEvent(
        new CustomEvent('numen:select', {
          bubbles: true,
          detail: { index: i, label: keys[i].textContent }
        })
      );
    }
    keys.forEach((key, i) => {
      key.id = uid + '-t' + i;
      panels[i].id = uid + '-p' + i;
      key.setAttribute('aria-controls', panels[i].id);
      panels[i].setAttribute('aria-labelledby', key.id);
      key.addEventListener('click', () => select(i));
      key.addEventListener('keydown', (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const move = {
          ArrowRight: (i + 1) % keys.length,
          ArrowLeft: (i + keys.length - 1) % keys.length,
          Home: 0,
          End: keys.length - 1
        };
        if (!Object.hasOwn(move, e.key)) return;
        e.preventDefault();
        const next = move[e.key];
        keys[next].focus({ preventScroll: true });
        select(next);
      });
    });
  }
});
