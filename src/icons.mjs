// Inline paths keep a copied control independent of any icon package.
const paths = {
  check: 'M4.5 12.5 9.5 17.5 20 6.5',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  heart:
    'M20.5 5.4a5.1 5.1 0 0 0-7.3 0L12 6.6l-1.2-1.2a5.15 5.15 0 0 0-7.3 7.3L12 21l8.5-8.3a5.15 5.15 0 0 0 0-7.3Z',
  star: 'm12 2.4 3 6.1 6.8 1-4.9 4.8 1.15 6.8L12 18l-6.05 3.1 1.2-6.8-4.95-4.8 6.8-1Z',
  smile: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8.1 14.2q3.9 4.9 7.8 0M9 9.5v.1m6-.1v.1',
  sparkle: 'M12 1C13.4 9 15 10.6 23 12c-8 1.4-9.6 3-11 11C10.6 15 9 13.4 1 12 9 10.6 10.6 9 12 1Z',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  lock: 'M5.5 10.5h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1ZM8 10.5V7a4 4 0 0 1 8 0v3.5M12 14.5v2',
  unlock:
    'M5.5 10.5h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1ZM8 10.5V7a4 4 0 0 1 8 0M12 14.5v2',
  copy: 'M9 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM16 5V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2',
  cart: 'M2 3h3l3.1 12h10.2l2.4-8.5H6.5M10 19.5a1 1 0 1 1-2 0 1 1 0 1 1 2 0Zm9 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
  send: 'M2 2.8 22 12 2 21.2l2-7.5L15 12 4 10.3Z',
  bin: 'M5 7h14l-1.2 13.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9ZM10 10.5l.4 6.7m3.6-6.7-.4 6.7',
  lid: 'M3 5h18M9 5V2h6v3',
  bell: 'M18 10a6 6 0 0 0-12 0c0 3-1.3 5-2.7 6.7h17.4C19.3 15 18 13 18 10ZM12 4V2m-2.4 17.5a2.7 2.7 0 0 0 4.8 0',
  play: 'M6 3.5v17L20 12Z',
  pause: 'M6 4h3v16H6zM15 4h3v16h-3z',
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
  link: 'm9.5 14.5 5-5M7 11 4.5 13.5a4.25 4.25 0 1 0 6 6L13 17m-2-10 2.5-2.5a4.25 4.25 0 1 1 6 6L17 13',
  mail: 'M3 5h18v14H3ZM3 6l9 7 9-7',
  chat: 'M20 3H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3v4l6-4h7a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z',
  erase: 'M9 5h12v14H9l-7-7ZM12 9l5 6m0-6-5 6',
  close: 'm6 6 12 12M18 6 6 18'
};
export function icon(name, solid = false) {
  if (!Object.hasOwn(paths, name)) throw new Error('Undefined icon ' + name);
  return (
    '<svg class="nu-icon nu-' +
    name +
    '" width="18" height="18" viewBox="0 0 24 24" fill="' +
    (solid ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="' +
    (solid ? '1.3' : '2') +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
