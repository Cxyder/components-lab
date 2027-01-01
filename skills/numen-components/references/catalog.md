# Component catalog

Choose by task, then read the linked HTML file. All paths are relative to this document. The file stem is the Numen Components fragment ID. Each file is complete and works locally.

All 79 controls support an optional `accent` in the link. Use six RGB hex digits without a leading hash. See [palette notes](integration.md) for contrast tokens. The table covers motion settings. Omit `--nu-` or `data-` from each property name in the URL and use bare integers. In the source, retain units on CSS lengths and times. Parenthesized units describe numeric values and are never appended in the code.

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
| [Magnetic Layers](../assets/components/magnetic-layers.html) | A magnetic button whose label travels further than its surface | `--nu-pull` 5–39px, default 31px<br>`--nu-return` 200–950ms, step 10, default 490ms |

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
| [Button to Progress](../assets/components/button-progress.html) | A button that narrows into a progress track | `--nu-morph` 200–1000ms, step 10, default 420ms<br>`data-duration` (ms) 640–2800, step 20, default 1320 |
| [Copy to Check](../assets/components/copy-check.html) | Copy a visible command and rotate into a check on success | `--nu-flip` 200–1000ms, step 10, default 440ms |

## Actions

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Like Burst](../assets/components/like-burst.html) | Reversible favorite toggle with a count | `data-radius` (px) 20–52, default 40 |
| [Add to Cart](../assets/components/add-to-cart.html) | A package lands inside a moving cart | — |
| [Send](../assets/components/send.html) | A departing paper plane for send feedback | — |
| [Delete](../assets/components/delete.html) | Letters falling into a bin after deletion | — |
| [Bell Ring](../assets/components/bell-ring.html) | Notification toggle with a swinging bell and badge | `--nu-swing` 380–1370ms, step 10, default 850ms |
| [Confetti](../assets/components/confetti.html) | A brief celebration for a milestone | `data-pieces` 6–48, default 27<br>`data-height` (px) 24–76, default 65 |
| [Hold to Delete](../assets/components/hold-delete.html) | Hold to fill an action or release early to drain it | `data-dwell` (ms) 600–2400, step 50, default 1150<br>`--nu-drain` 100–730ms, step 10, default 290ms |
| [Liquid Heart](../assets/components/liquid-heart.html) | A filling heart with a reversible count | `--nu-fill` 300–1400ms, step 10, default 740ms |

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

## Switches and ranges

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Toggle Squash](../assets/components/toggle-squash.html) | A native switch with a stretching, spring-loaded thumb | `--nu-tempo` 210–910ms, step 10, default 460ms<br>`data-stretch` (%) 0–50, default 34 |
| [Velocity Tilt](../assets/components/velocity-tilt.html) | A range with a readout that leans at speed | `data-tilt` (deg) 2–24, default 16<br>`--nu-return` 200–1000ms, step 10, default 420ms |
| [Chapter Scrubber](../assets/components/chapter-scrubber.html) | Choose a chapter or scrub a timeline with magnetic stops | `data-snaprange` (s) 0–8, default 3<br>`--nu-pulse` 200–1000ms, step 10, default 390ms |

## Interface blocks

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Tab Pill Glide](../assets/components/tab-glide.html) | A segmented choice with a delayed trailing edge | `--nu-glide` 220–900ms, step 10, default 430ms<br>`--nu-lag` 0–170ms, step 10, default 90ms |
| [Skeleton Handoff](../assets/components/skeleton-handoff.html) | A report whose placeholders match its text and chart | `--nu-dissolve` 200–1000ms, step 10, default 450ms<br>`data-delay` (ms) 350–2400, step 10, default 930 |
| [Origin Menu](../assets/components/origin-menu.html) | Open a context menu from either corner, with keyboard selection | `--nu-pop` 150–720ms, step 10, default 310ms |
| [Search Rail](../assets/components/search-rail.html) | Make room for a search input within a navigation row | `--nu-expand` 180–820ms, step 10, default 450ms |
| [Shared Element](../assets/components/shared-card.html) | Expand a cover and title into an inline detail view | `--nu-morph` 270–920ms, step 10, default 520ms |
| [Elastic Inbox](../assets/components/elastic-inbox.html) | A scrollable list with a damped pull handle | `data-travel` (px) 28–92, default 74<br>`--nu-recoil` 200–1000ms, step 10, default 540ms |
| [List Cascade](../assets/components/list-cascade.html) | Filter rows and stagger their entrance in either direction | `data-lag` (ms) 10–110, step 5, default 50<br>`data-entry` (ms) 160–770, step 10, default 350 |
| [Directional Tabs](../assets/components/directional-tabs.html) | Keyboard tabs with a sliding underline and persistent settings | `--nu-slide` 160–760ms, step 10, default 330ms |
| [Toast Stack](../assets/components/toast-stack.html) | Dismiss a stack of notices with swipes, buttons or arrows | `data-threshold` (%) 15–66, default 32<br>`--nu-spring` 200–1000ms, step 10, default 410ms |
| [Accordion Reveal](../assets/components/accordion-reveal.html) | Variable-height answers with staggered text | `--nu-open` 180–880ms, step 10, default 380ms |
| [Parallax Header](../assets/components/parallax-header.html) | Collapse a landscape and keep its title during native scroll | `data-speed` (%) 0–80, default 32<br>`data-blur` (px) 0–10, default 6 |
| [Undo Countdown](../assets/components/undo-ring.html) | Undo local removal with a deadline and countdown ring | `data-seconds` (s) 3–15, default 5 |

## Icon buttons

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Menu to Close](../assets/components/icon-menu.html) | Fold three lines into one stroke, then unfold it into a reversible close icon | `--nu-tempo` 180–1400ms, step 10, default 560ms |
| [Play to Pause](../assets/components/icon-play.html) | Split a play triangle into pause bars | `--nu-tempo` 180–1400ms, step 10, default 380ms |
| [Add to List](../assets/components/icon-list.html) | Turn an add icon into a check | `--nu-tempo` 180–1400ms, step 10, default 360ms |
| [Copy Icon](../assets/components/icon-copy.html) | Copy plain text and merge two sheets into a check | `--nu-tempo` 180–1400ms, step 10, default 450ms |
| [Download Icon](../assets/components/icon-download.html) | Drop an arrow onto a tray and draw a check | `--nu-tempo` 180–1400ms, step 10, default 580ms |
| [Send Icon](../assets/components/icon-send.html) | Launch a paper plane with a short trail | `--nu-tempo` 180–1400ms, step 10, default 640ms |
| [Pin](../assets/components/icon-pin.html) | Straighten a pin on impact | `--nu-tempo` 180–1400ms, step 10, default 480ms |
| [Bookmark](../assets/components/icon-bookmark.html) | Fill a saved bookmark with a brief burst | `--nu-tempo` 180–1400ms, step 10, default 540ms |
| [Delete Icon](../assets/components/icon-delete.html) | Open and drop a hinged bin lid | `--nu-tempo` 180–1400ms, step 10, default 860ms |
| [Refresh](../assets/components/icon-refresh.html) | Turn two arrows through a complete cycle | `--nu-tempo` 180–1400ms, step 10, default 760ms |
| [Mute](../assets/components/icon-mute.html) | Mute a microphone with a diagonal stroke | `--nu-tempo` 180–1400ms, step 10, default 370ms |
| [Show to Hide](../assets/components/icon-visibility.html) | Close an eye and reveal the lashes | `--nu-tempo` 180–1400ms, step 10, default 350ms |

## Navigation bars

| Component | Use for | Adjustable values |
| --- | --- | --- |
| [Floating Pill](../assets/components/floating-pill.html) | Slide a softly raised pill under a link with a trailing accent mark | `--nu-glide` 180–850ms, step 10, default 430ms<br>`--nu-mark` 8–34px, default 16px |
| [Magnetic Underline](../assets/components/magnetic-underline.html) | Follow a pointer inside the active link and settle back on the current section | `data-pull` (%) 0–85, default 48<br>`--nu-follow` 140–740ms, step 10, default 340ms |
| [Liquid Navigation](../assets/components/liquid-navigation.html) | Follow the pointer inside each link with two fluid edges and a contrasting text layer | `data-glide` (ms) 200–980, step 10, default 520<br>`data-tension` (%) 0–100, default 62 |
| [Expandable Navigation](../assets/components/expandable-navigation.html) | Reveal one label at a time in a compact navigation bar | `--nu-expand` 150–880ms, step 10, default 420ms<br>`--nu-delay` 0–180ms, step 10, default 60ms |
| [Floating Dock](../assets/components/floating-dock.html) | Raise and settle six icons continuously by proximity, with tooltips on focus and touch | `--nu-zoom` (%) 8–42, default 28<br>`--nu-lift` 3–15px, default 9px<br>`--nu-settle` 140–710ms, step 10, default 310ms |
