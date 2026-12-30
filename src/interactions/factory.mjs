import { define } from '../component.mjs';

// A thin authoring layer. Exported specimens include only their own styles
// and handler. The supporting helpers below do not ship with the example.
export function study({ kind = 'panel', group = 'Interfacce', css, ...options }) {
  return {
    ...define({
      kind,
      group,
      theme: 'custom',
      ...options,
      css: Array.isArray(css) ? css.join('\n') : css
    }),
    series: 'motion'
  };
}
export const panel = [
  '&{display:block;place-items:normal;width:min(264px,100%);min-width:0;background:linear-gradient(153deg,#252529,#18181b 72%);box-shadow:inset 0 0 0 1px #ffffff16,inset 0 1px #ffffff12,0 8px 18px #0002;border-radius:17px;font-size:13px;font-weight:550;letter-spacing:-.014em;text-align:left;line-height:1.35;color:#f5f4ee;padding:14px;}',
  '& button:focus-visible{outline-offset:1px;}',
  '& small{font-weight:500;display:block;color:#b9b9be;font-size:11px;line-height:1.45;}'
].join('\n');
export const sr =
  '& .nu-sr{position:absolute;overflow:hidden;width:1px;height:1px;margin:-1px;clip-path:inset(50%);white-space:nowrap;}';
export const hiddenName = (name) => '<span class="nu-sr">' + name + '</span>';
export const dial = [
  '&{width:min(252px,100%);min-width:0;display:block;place-items:normal;direction:ltr;}',
  '& .nu-rail{width:100%;--nu-pos:calc(10px + (100% - 20px) * var(--nu-f));height:44px;position:relative;}',
  '& input{appearance:none;opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y pinch-zoom;}',
  '& input::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:40px;} & input::-moz-range-thumb{width:20px;height:40px;border:none;}',
  '& .nu-rail:has(:focus-visible){outline:2px solid var(--nu-on-dark);border-radius:8px;outline-offset:2px;}',
  '& .nu-rail:before,& .nu-rail:after{content:"";pointer-events:none;position:absolute;top:calc(50% - 3px);height:6px;border-radius:20px;left:1px;right:1px;background:#414144;box-shadow:inset 0 1px 3px #0006;}',
  '& .nu-rail:after{right:auto;width:calc(var(--nu-pos) - 1px);background:var(--nu-accent);box-shadow:inset 0 1px #fff3, 0 1px 12px color-mix(in srgb,var(--nu-accent) 18%,transparent);}',
  '& .nu-handle{position:absolute;z-index:1;pointer-events:none;left:var(--nu-pos);top:50%;width:20px;height:20px;border-radius:50%;transform:translate(-50%,-50%);background:linear-gradient(#fff,#e4e3e1);box-shadow:0 2px 6px #0008,0 0 0 2px var(--nu-accent);transition:scale .16s;}'
].join('\n');
export function symbol(content, size = 24) {
  return (
    '<svg viewBox="0 0 ' +
    size +
    ' ' +
    size +
    '" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
    content +
    '</svg>'
  );
}
export function line(d, style = '') {
  return '<path ' + (style ? 'class="nu-' + style + '" ' : '') + 'd="' + d + '"/>';
}
export const tick = '<path class="nu-tick" d="M5.2 12.5 9.5 17 19.3 6.9" pathLength="1"/>';
