// The build and gallery share this pure function. Exported HTML files need only
// the resulting CSS values, even when running without the lab or offline.
export function paletteFor(accent) {
  if (typeof accent !== 'string' || !/^#[0-9a-f]{6}$/i.test(accent))
    throw new Error('Expected a six-digit RGB color.');
  const rgb = accent
    .slice(1)
    .match(/../g)
    .map((channel) => parseInt(channel, 16));
  const hex = (channels) => '#' + channels.map((v) => v.toString(16).padStart(2, '0')).join('');
  function luminance(channels) {
    const [r, g, b] = channels.map((value) => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contrast(a, b) {
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }
  const light = luminance(rgb);
  // Preserve the actual pigment on surfaces. For small labels, move towards
  // black or white only as much as required on the two demonstration surfaces.
  function readable(background, end) {
    const base = luminance(background);
    if (contrast(light, base) >= 4.5) return hex(rgb);
    let lo = 0,
      hi = 256;
    const mix = (n) => rgb.map((v) => Math.round(v + ((end - v) * n) / 256));
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (contrast(luminance(mix(mid)), base) >= 4.5) hi = mid;
      else lo = mid;
    }
    return hex(mix(hi));
  }
  return {
    '--nu-accent': hex(rgb),
    '--nu-ink':
      contrast(light, luminance([20, 20, 20])) >= 4.5
        ? '#141414'
        : contrast(light, 0) >= 4.5
          ? '#000000'
          : '#ffffff',
    '--nu-on-dark': readable([41, 41, 44], 255),
    '--nu-on-light': readable([239, 236, 227], 0)
  };
}
