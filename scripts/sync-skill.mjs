import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const purpose = {
  'press-down': 'Tactile press with a stable target and a spring return',
  ripple: 'Touch feedback centered on the exact point of contact',
  jelly: 'Playful elastic compression with a damped rebound',
  magnetic: 'A featured CTA that follows a nearby pointer',
  tilt: 'A dimensional preview with a shifting edge shadow',
  'echo-ring': 'Three fading rings for a repeatable pulse',
  'fill-sweep': 'An accent sweep that exits on the opposite side',
  'border-draw': 'Subtle outlining from two points on a rounded control',
  shine: 'A short glint for a featured action',
  'pixel-fill': 'A stepped, reversible mosaic reveal',
  spotlight: 'A small moving reveal inside a label',
  'liquid-fill': 'Two independent waves rising behind an action',
  'text-roll': 'Letter-by-letter roll from the side of entry',
  'arrow-slide': 'An advancing arrow for next steps and links',
  flip: 'Front and back labels on a reversible button',
  peel: 'A folded corner reveals a second symbol',
  tooltip: 'A shortcut hint on hover or focus, dismissible with Escape',
  'gooey-split': 'A label and an icon stretch apart on one target',
  'load-to-check': 'Pending and completion feedback for a submission',
  download: 'Progress with a percentage, fill and completion state',
  'hold-to-confirm': 'Continuous hold with visible progress and cancellation',
  'slide-to-unlock': 'Drag to confirm with keyboard operation',
  copied: 'Copy text to the clipboard with a retry state',
  'error-shake': 'Short damped motion accompanying a validation message',
  'like-burst': 'Reversible favorite toggle with a count',
  'add-to-cart': 'A package lands inside a moving cart',
  send: 'A departing paper plane for send feedback',
  delete: 'Letters falling into a bin after deletion',
  'bell-ring': 'Notification toggle with a swinging bell and badge',
  confetti: 'A brief celebration for a milestone',
  'day-night': 'Theme switch with layered sky and moving moon',
  'play-pause': 'Playback toggle with a silent animated waveform',
  stepper: 'An Add button becomes a quantity stepper and closes at zero',
  'share-split': 'Reveal a choice of share channels',
  'search-expand': 'Expand a search field from a compact lens',
  reactions: 'Choose a reaction from a small icon tray',
  'tactile-stepper': 'Tap to step once or hold to accelerate through digits',
  'scroll-picker': 'Select an integer by wheel, swipe, tap or keyboard',
  'quick-presets': 'Tap, drag or use arrow keys to select a pack size',
  'direct-entry': 'Edit a selection, confirm a valid number or restore it',
  'stock-selector': 'Preview available units and commit the quantity on release',
  'case-unit': 'Slide between pieces and cases without changing the order',
  'toggle-squash': 'A native switch with a stretching, spring-loaded thumb',
  'hold-delete': 'Hold to fill an action or release early to drain it',
  'magnetic-layers': 'A magnetic button whose label travels further than its surface',
  'tab-glide': 'A segmented choice with a delayed trailing edge',
  'skeleton-handoff': 'A report whose placeholders match its text and chart',
  'button-progress': 'A button that narrows into a progress track',
  'origin-menu': 'Open a context menu from either corner, with keyboard selection',
  'search-rail': 'Make room for a search input within a navigation row',
  'velocity-tilt': 'A range with a readout that leans at speed',
  'liquid-heart': 'A filling heart with a reversible count',
  'shared-card': 'Expand a cover and title into an inline detail view',
  'elastic-inbox': 'A scrollable list with a damped pull handle',
  'list-cascade': 'Filter rows and stagger their entrance in either direction',
  'chapter-scrubber': 'Choose a chapter or scrub a timeline with magnetic stops',
  'directional-tabs': 'Keyboard tabs with a sliding underline and persistent settings',
  'toast-stack': 'Dismiss a stack of notices with swipes, buttons or arrows',
  'accordion-reveal': 'Variable-height answers with staggered text',
  'copy-check': 'Copy a visible command and rotate into a check on success',
  'parallax-header': 'Collapse a landscape and keep its title during native scroll',
  'undo-ring': 'Undo local removal with a deadline and countdown ring',
  'icon-menu': 'Fold three lines into one stroke, then unfold it into a reversible close icon',
  'icon-play': 'Split a play triangle into pause bars',
  'icon-list': 'Turn an add icon into a check',
  'icon-copy': 'Copy plain text and merge two sheets into a check',
  'icon-download': 'Drop an arrow onto a tray and draw a check',
  'icon-send': 'Launch a paper plane with a short trail',
  'icon-pin': 'Straighten a pin on impact',
  'icon-bookmark': 'Fill a saved bookmark with a brief burst',
  'icon-delete': 'Open and drop a hinged bin lid',
  'icon-refresh': 'Turn two arrows through a complete cycle',
  'icon-mute': 'Mute a microphone with a diagonal stroke',
  'icon-visibility': 'Close an eye and reveal the lashes',
  'floating-pill': 'Slide a softly raised pill under a link with a trailing accent mark',
  'magnetic-underline':
    'Follow a pointer inside the active link and settle back on the current section',
  'liquid-navigation':
    'Follow the pointer inside each link with two fluid edges and a contrasting text layer',
  'expandable-navigation': 'Reveal one label at a time in a compact navigation bar',
  'floating-dock':
    'Raise and settle six icons continuously by proximity, with tooltips on focus and touch'
};
const groups = {
  Movimento: 'Motion',
  Superficie: 'Surface',
  Trasformazione: 'Transformations',
  Conferme: 'Feedback',
  Azioni: 'Actions',
  Controlli: 'Controls',
  Quantità: 'Quantity inputs',
  Selettori: 'Switches and ranges',
  Interfacce: 'Interface blocks',
  Icone: 'Icon buttons',
  Navigazione: 'Navigation bars'
};
const folder = new URL('../skills/numen-components/', import.meta.url);

export function indexFor(items) {
  const sections = new Map();
  for (const item of items) {
    const group = groups[item.group];
    if (!group || !purpose[item.id])
      throw new Error('Describe ' + item.id + ' in the local skill catalog.');
    if (!sections.has(group)) sections.set(group, []);
    const controls = (item.parameters || []).map((k) => {
      const key = k.attribute ? 'data-' + k.key : '--nu-' + k.key;
      const unit = k.unit && (k.attribute || k.unit === '%') ? ' (' + k.unit + ')' : '';
      const suffix = unit ? '' : k.unit;
      return (
        '`' +
        key +
        '`' +
        unit +
        ' ' +
        k.min +
        '–' +
        k.max +
        suffix +
        (k.step > 1 ? ', step ' + k.step : '') +
        ', default ' +
        k.value +
        suffix
      );
    });
    sections
      .get(group)
      .push(
        '| [' +
          item.name +
          '](../assets/components/' +
          item.id +
          '.html) | ' +
          purpose[item.id] +
          ' | ' +
          (controls.join('<br>') || '—') +
          ' |'
      );
  }
  const lines = [
    '# Component catalog',
    '',
    'Choose by task, then read the linked HTML file. All paths are relative to this document. The file stem is the Numen Components fragment ID. Each file is complete and works locally.',
    '',
    'All ' +
      items.length +
      ' controls support an optional `accent` in the link. Use six RGB hex digits without a leading hash. See [palette notes](integration.md) for contrast tokens. The table covers motion settings. Omit `--nu-` or `data-` from each property name in the URL and use bare integers. In the source, retain units on CSS lengths and times. Parenthesized units describe numeric values and are never appended in the code.',
    '',
    'For example, `#press-down?depth=9&bounce=65&accent=9478ff` sets `--nu-depth: 9px;`, `--nu-bounce: 65;` and `--nu-accent: #9478ff;`.',
    ''
  ];
  for (const [heading, rows] of sections)
    lines.push(
      '## ' + heading,
      '',
      '| Component | Use for | Adjustable values |',
      '| --- | --- | --- |',
      ...rows,
      ''
    );
  return lines.join('\n');
}

async function sync() {
  await build();
  const { collection, fileFor } = await import('../dist/collection.mjs');
  const index = indexFor(collection);
  await mkdir(new URL('assets/components/', folder), { recursive: true });
  await mkdir(new URL('references/', folder), { recursive: true });
  for (const item of collection)
    await writeFile(new URL('assets/components/' + item.id + '.html', folder), fileFor(item));
  await writeFile(new URL('references/catalog.md', folder), index);
  await writeFile(new URL('LICENSE', folder), await readFile(new URL('../LICENSE', import.meta.url)));
  console.log('Bundled', collection.length, 'standalone HTML examples with the skill.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await sync();
