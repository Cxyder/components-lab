// The same limits drive the controls in UI Lab and the standalone examples.
// CSS receives lengths/times with units. JavaScript reads numeric data attributes.
function knob(key, label, value, min, max, step, unit = '', attribute = false) {
  if (!/^[a-z]+$/.test(key) || value < min || value > max || (value - min) % step || (max - min) % step)
    throw new Error('Invalid parameter ' + key);
  return { key, label, value, min, max, step, unit, attribute };
}
const duration = (key, label, value, min = 200, max = 1000) =>
  knob(key, label, value, min, max, 10, 'ms');

export const tuning = {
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
