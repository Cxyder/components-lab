// The same limits drive the gallery controls and the standalone examples.
// CSS receives lengths/times with units. JavaScript reads numeric data attributes.
function knob(key, label, value, min, max, step, unit = '', attribute = false) {
  if (!/^[a-z]+$/.test(key) || value < min || value > max || (value - min) % step || (max - min) % step)
    throw new Error('Invalid parameter ' + key);
  return { key, label, value, min, max, step, unit, attribute };
}
const duration = (key, label, value, min = 200, max = 1000) =>
  knob(key, label, value, min, max, 10, 'ms');

// Duration in milliseconds for each compact SVG action.
const iconTimings = {
  menu: 560,
  play: 380,
  list: 360,
  copy: 450,
  download: 580,
  send: 640,
  pin: 480,
  bookmark: 540,
  delete: 860,
  refresh: 760,
  mute: 370,
  visibility: 350
};
export const tuning = {
  'floating-pill': [
    duration('glide', 'Scorrimento', 430, 180, 850),
    knob('mark', 'Trattino', 16, 8, 34, 1, 'px')
  ],
  'magnetic-underline': [
    knob('pull', 'Attrazione', 48, 0, 85, 1, '%', true),
    duration('follow', 'Inseguimento', 340, 140, 740)
  ],
  'liquid-navigation': [
    knob('glide', 'Scorrimento', 520, 200, 980, 10, 'ms', true),
    knob('tension', 'Tensione', 62, 0, 100, 1, '%', true)
  ],
  'expandable-navigation': [
    duration('expand', 'Espansione', 420, 150, 880),
    duration('delay', 'Ritardo testo', 60, 0, 180)
  ],
  'floating-dock': [
    knob('zoom', 'Ingrandimento', 28, 8, 42, 1, '%'),
    knob('lift', 'Sollevamento', 9, 3, 15, 1, 'px'),
    duration('settle', 'Rientro', 310, 140, 710)
  ],
  'toggle-squash': [
    duration('tempo', 'Durata', 460, 210, 910),
    knob('stretch', 'Elasticità', 34, 0, 50, 1, '%', true)
  ],
  'hold-delete': [
    knob('dwell', 'Pressione', 1150, 600, 2400, 50, 'ms', true),
    duration('drain', 'Rientro', 290, 100, 730)
  ],
  'magnetic-layers': [
    knob('pull', 'Attrazione', 31, 5, 39, 1, 'px'),
    duration('return', 'Ritorno', 490, 200, 950)
  ],
  'tab-glide': [
    duration('glide', 'Scorrimento', 430, 220, 900),
    duration('lag', 'Ritardo', 90, 0, 170)
  ],
  'skeleton-handoff': [
    duration('dissolve', 'Dissolvenza', 450),
    knob('delay', 'Attesa', 930, 350, 2400, 10, 'ms', true)
  ],
  'button-progress': [
    duration('morph', 'Passaggio', 420),
    knob('duration', 'Durata', 1320, 640, 2800, 20, 'ms', true)
  ],
  'origin-menu': [duration('pop', 'Apertura', 310, 150, 720)],
  'search-rail': [duration('expand', 'Apertura', 450, 180, 820)],
  'velocity-tilt': [
    knob('tilt', 'Inclinazione', 16, 2, 24, 1, 'deg', true),
    duration('return', 'Ritorno', 420)
  ],
  'liquid-heart': [duration('fill', 'Riempimento', 740, 300, 1400)],
  'shared-card': [duration('morph', 'Espansione', 520, 270, 920)],
  'elastic-inbox': [
    knob('travel', 'Corsa', 74, 28, 92, 1, 'px', true),
    duration('recoil', 'Ritorno', 540)
  ],
  'list-cascade': [
    knob('lag', 'Tra le righe', 50, 10, 110, 5, 'ms', true),
    knob('entry', 'Ingresso', 350, 160, 770, 10, 'ms', true)
  ],
  'chapter-scrubber': [
    knob('snaprange', 'Soglia', 3, 0, 8, 1, 's', true),
    duration('pulse', 'Impulso', 390)
  ],
  'directional-tabs': [duration('slide', 'Passaggio', 330, 160, 760)],
  'toast-stack': [
    knob('threshold', 'Distanza', 32, 15, 66, 1, '%', true),
    duration('spring', 'Rientro', 410)
  ],
  'accordion-reveal': [duration('open', 'Apertura', 380, 180, 880)],
  'copy-check': [duration('flip', 'Rotazione', 440)],
  'parallax-header': [
    knob('speed', 'Profondità', 32, 0, 80, 1, '%', true),
    knob('blur', 'Sfocatura', 6, 0, 10, 1, 'px', true)
  ],
  'undo-ring': [knob('seconds', 'Scadenza', 5, 3, 15, 1, 's', true)],
  ...Object.fromEntries(
    Object.entries(iconTimings).map(([id, ms]) => [
      'icon-' + id,
      [duration('tempo', 'Durata', ms, 180, 1400)]
    ])
  ),
  'press-down': [
    knob('resistance', 'Resistenza', 42, 0, 100, 1, '%'),
    knob('depth', 'Corsa', 6, 2, 12, 1, 'px'),
    knob('bounce', 'Rimbalzo', 46, 0, 100, 1, '%')
  ],
  ripple: [knob('duration', 'Durata onda', 840, 320, 1600, 20, 'ms', true)],
  jelly: [
    knob('elasticity', 'Elasticità', 14, 3, 28, 1, '%', true),
    knob('duration', 'Assestamento', 735, 315, 1200, 15, 'ms', true)
  ],
  magnetic: [
    knob('pull', 'Attrazione', 24, 6, 36, 1, 'px'),
    duration('return', 'Ritorno', 540, 180, 950)
  ],
  tilt: [
    knob('angle', 'Inclinazione', 18, 4, 30, 1, 'deg'),
    duration('return', 'Ritorno', 520, 180, 950)
  ],
  'echo-ring': [
    knob('gap', 'Intervallo', 125, 50, 300, 5, 'ms', true),
    knob('duration', 'Durata onda', 1040, 480, 1600, 20, 'ms', true)
  ],
  'fill-sweep': [duration('sweep', 'Passaggio', 520)],
  'border-draw': [
    duration('trace', 'Durata tratto', 520, 200, 1250),
    knob('stroke', 'Spessore', 2, 1, 5, 1, 'px')
  ],
  shine: [duration('glint', 'Riflesso', 770, 320, 1500)],
  'pixel-fill': [duration('pixels', 'Riempimento', 410, 240, 1120)],
  spotlight: [
    knob('radius', 'Raggio', 32, 12, 70, 1, 'px'),
    duration('follow', 'Inseguimento', 130, 40, 360)
  ],
  'liquid-fill': [duration('rise', 'Salita', 850, 360, 1440), duration('wave', 'Onda', 940, 340, 1500)],
  'text-roll': [
    duration('roll', 'Scorrimento', 390, 180, 840),
    knob('delay', 'Tra le lettere', 32, 0, 80, 2, 'ms')
  ],
  flip: [duration('flip', 'Rotazione', 610, 260, 1160)],
  'gooey-split': [duration('split', 'Separazione', 560, 260, 1060)],
  'error-shake': [knob('shake', 'Ampiezza', 7, 2, 12, 1, 'px')],
  'like-burst': [knob('radius', 'Raggio', 40, 20, 52, 1, 'px', true)],
  'bell-ring': [duration('swing', 'Oscillazione', 850, 380, 1370)],
  confetti: [
    knob('pieces', 'Coriandoli', 27, 6, 48, 1, '', true),
    knob('height', 'Altezza', 65, 24, 76, 1, 'px', true)
  ],
  'day-night': [duration('sky', 'Transizione', 570, 230, 1260)],
  'play-pause': [duration('tempo', 'Durata ciclo', 780, 300, 1500)],
  'search-expand': [duration('expand', 'Apertura', 460, 180, 900)],
  'tactile-stepper': [knob('turn', 'Rotazione cifre', 325, 125, 625, 5, 'ms', true)],
  'scroll-picker': [knob('inertia', 'Inerzia', 235, 0, 400, 5, '%', true)],
  'quick-presets': [duration('travel', 'Scorrimento', 430, 160, 770)],
  'direct-entry': [duration('unfold', 'Apertura', 310, 160, 590)],
  'stock-selector': [duration('rise', 'Riempimento', 230, 100, 540)],
  'case-unit': [duration('shift', 'Passaggio', 390, 180, 780)]
};

export function defaults(id) {
  const parameters = tuning[id] || [];
  const properties = [],
    attributes = [];
  for (const knob of parameters) {
    if (knob.attribute) attributes.push(' data-' + knob.key + '="' + knob.value + '"');
    else
      properties.push(
        '--nu-' + knob.key + ':' + knob.value + (knob.unit === '%' ? '' : knob.unit) + ';'
      );
  }
  return {
    parameters,
    attributes: attributes.join(''),
    declarations: properties.join('')
  };
}
