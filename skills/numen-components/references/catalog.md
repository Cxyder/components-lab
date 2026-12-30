# Component catalog

Choose by task, then read the linked HTML file. All paths are relative to this document. The file stem is the UI Lab fragment ID. Each file is complete and works locally.

All 42 controls support an optional `accent` in the link. Use six RGB hex digits without a leading hash. See [palette notes](integration.md) for contrast tokens. The table covers motion settings. Omit `--nu-` or `data-` from each property name in the URL and use bare integers. In the source, retain units on CSS lengths and times. Parenthesized units describe numeric values and are never appended in the code.

For example, `#press-down?depth=9&bounce=65&accent=9478ff` sets `--nu-depth: 9px;`, `--nu-bounce: 65;` and `--nu-accent: #9478ff;`.

## Motion

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Press Down](../assets/components/press-down.html) | Tactile press with a stable target and a spring return | `--nu-resistance` (%) 0–100, default 42<br>`--nu-depth` 2–12px, default 6px<br>`--nu-bounce` (%) 0–100, default 46 |
| [Ripple](../assets/components/ripple.html) | Touch feedback centered on the exact point of contact | `data-duration` (ms) 320–1600, step 20, default 840 |
| [Jelly](../assets/components/jelly.html) | Playful elastic compression with a damped rebound | `data-elasticity` (%) 3–28, default 14<br>`data-duration` (ms) 315–1200, step 15, default 735 |
| [Magnetic](../assets/components/magnetic.html) | A featured CTA that follows a nearby pointer | `--nu-pull` 6–36px, default 24px<br>`--nu-return` 180–950ms, step 10, default 540ms |
| [3D Tilt](../assets/components/tilt.html) | A dimensional preview with a shifting edge shadow | `--nu-angle` 4–30deg, default 18deg<br>`--nu-return` 180–950ms, step 10, default 520ms |
| [Echo Ring](../assets/components/echo-ring.html) | Three fading rings for a repeatable pulse | `data-gap` (ms) 50–300, step 5, default 125<br>`data-duration` (ms) 480–1600, step 20, default 1040 |

## Surface

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Fill Sweep](../assets/components/fill-sweep.html) | An accent sweep that exits on the opposite side | `--nu-sweep` 200–1000ms, step 10, default 520ms |
| [Border Draw](../assets/components/border-draw.html) | Subtle outlining from two points on a rounded control | `--nu-trace` 200–1250ms, step 10, default 520ms<br>`--nu-stroke` 1–5px, default 2px |
| [Shine](../assets/components/shine.html) | A short glint for a featured action | `--nu-glint` 320–1500ms, step 10, default 770ms |
| [Pixel Fill](../assets/components/pixel-fill.html) | A stepped, reversible mosaic reveal | `--nu-pixels` 240–1120ms, step 10, default 410ms |
| [Spotlight](../assets/components/spotlight.html) | A small moving reveal inside a label | `--nu-radius` 12–70px, default 32px<br>`--nu-follow` 40–360ms, step 10, default 130ms |
| [Liquid Fill](../assets/components/liquid-fill.html) | Two independent waves rising behind an action | `--nu-rise` 360–1440ms, step 10, default 850ms<br>`--nu-wave` 340–1500ms, step 10, default 940ms |

## Transformations

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Text Roll](../assets/components/text-roll.html) | Letter-by-letter roll from the side of entry | `--nu-roll` 180–840ms, step 10, default 390ms<br>`--nu-delay` 0–80ms, step 2, default 32ms |
| [Arrow Slide](../assets/components/arrow-slide.html) | An advancing arrow for next steps and links | — |
| [Flip](../assets/components/flip.html) | Front and back labels on a reversible button | `--nu-flip` 260–1160ms, step 10, default 610ms |
| [Peel](../assets/components/peel.html) | A folded corner reveals a second symbol | — |
| [Tooltip](../assets/components/tooltip.html) | A shortcut hint on hover or focus, dismissible with Escape | — |
| [Gooey Split](../assets/components/gooey-split.html) | A label and an icon stretch apart on one target | `--nu-split` 260–1060ms, step 10, default 560ms |

## Feedback

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Load to Check](../assets/components/load-to-check.html) | Pending and completion feedback for a submission | — |
| [Download](../assets/components/download.html) | Progress with a percentage, fill and completion state | — |
| [Hold to Confirm](../assets/components/hold-to-confirm.html) | Continuous hold with visible progress and cancellation | — |
| [Slide to Unlock](../assets/components/slide-to-unlock.html) | Drag to confirm with keyboard operation | — |
| [Copied](../assets/components/copied.html) | Copy text to the clipboard with a retry state | — |
| [Error Shake](../assets/components/error-shake.html) | Short damped motion accompanying a validation message | `--nu-shake` 2–12px, default 7px |

## Actions

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Like Burst](../assets/components/like-burst.html) | Reversible favorite toggle with a count | `data-radius` (px) 20–52, default 40 |
| [Add to Cart](../assets/components/add-to-cart.html) | A package lands inside a moving cart | — |
| [Send](../assets/components/send.html) | A departing paper plane for send feedback | — |
| [Delete](../assets/components/delete.html) | Letters falling into a bin after deletion | — |
| [Bell Ring](../assets/components/bell-ring.html) | Notification toggle with a swinging bell and badge | `--nu-swing` 380–1370ms, step 10, default 850ms |
| [Confetti](../assets/components/confetti.html) | A brief celebration for a milestone | `data-pieces` 6–48, default 27<br>`data-height` (px) 24–76, default 65 |

## Controls

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Day / Night](../assets/components/day-night.html) | Theme switch with layered sky and moving moon | `--nu-sky` 230–1260ms, step 10, default 570ms |
| [Play / Pause](../assets/components/play-pause.html) | Playback toggle with a silent animated waveform | `--nu-tempo` 300–1500ms, step 10, default 780ms |
| [Stepper](../assets/components/stepper.html) | An Add button becomes a quantity stepper and closes at zero | — |
| [Share Split](../assets/components/share-split.html) | Reveal a choice of share channels | — |
| [Search Expand](../assets/components/search-expand.html) | Expand a search field from a compact lens | `--nu-expand` 180–900ms, step 10, default 460ms |
| [Reactions](../assets/components/reactions.html) | Choose a reaction from a small icon tray | — |

## Quantity inputs

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Tactile Stepper](../assets/components/tactile-stepper.html) | Tap to step once or hold to accelerate through digits | `data-turn` (ms) 125–625, step 5, default 325 |
| [Scroll Picker](../assets/components/scroll-picker.html) | Select an integer by wheel, swipe, tap or keyboard | `data-inertia` (%) 0–400, step 5, default 235 |
| [Quick Presets](../assets/components/quick-presets.html) | Tap, drag or use arrow keys to select a pack size | `--nu-travel` 160–770ms, step 10, default 430ms |
| [Direct Entry](../assets/components/direct-entry.html) | Edit a selection, confirm a valid number or restore it | `--nu-unfold` 160–590ms, step 10, default 310ms |
| [Stock Selector](../assets/components/stock-selector.html) | Preview available units and commit the quantity on release | `--nu-rise` 100–540ms, step 10, default 230ms |
| [Case & Unit](../assets/components/case-unit.html) | Slide between pieces and cases without changing the order | `--nu-shift` 180–780ms, step 10, default 390ms |
