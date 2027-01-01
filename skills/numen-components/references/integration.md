# Integration notes

Each standalone file initializes every matching root once. A second copy keeps separate state. Syntax such as `data-numen="case-unit"` is a style and behavior scope. Keep it intact, or change all references together.

## Palette

The lab exports a complete palette for each variant. Keep the matching root attributes and CSS together. When adapting a control offline, update only the properties it uses.

- `--nu-accent` sets the exact secondary color on the base, fill or small detail. The link value `accent=9478ff` becomes `#9478ff`.
- `--nu-ink` sets text or icons over the accent. Choose dark ink on a light accent and white on a dark one.
- `--nu-on-dark` and `--nu-on-light` are accent variations for foregrounds and focus indicators. Adjust toward white on dark surfaces or black on light surfaces as needed. Check label contrast against the real background, including the pressed state. Aim for 4.5:1 or better for normal text.
- Apply custom properties on the root of each variant. Avoid a page-wide override if different instances use different colors.

## Quantity controls

- Tactile Stepper rolls the digit that changed. Holding repeats until release, cancellation or a boundary. Escape stops repetition and preserves completed steps.
- Scroll Picker commits once it settles. A faster release adds travel. Escape cancels a drag. At the ends, the wheel can scroll the page.
- Quick Presets and Case & Unit accept taps, horizontal drags, arrow keys, Home and End. An interrupted drag keeps the last choice. Case & Unit keeps the total in `items`.
- Direct Entry accepts 1–999. Enter or the check key commits a valid number. An invalid confirmation keeps editing open. Escape restores the prior value.
- Stock Selector previews the current amount during a drag. Subscribe to the committed event for cart updates.

## Navigation

- Replace the example `href` values with URLs or fragment links to real sections. The standalone examples stay on the page when a sample fragment has no target. Normal links, modified clicks, downloads and new tabs retain their native behavior.
- Put `aria-current="page"` on the active link when rendering the page. Localize the navigation label and any icon labels. Insert a decorative SVG or image inside `.nu-sign` if you have a logo. The empty slot collapses automatically. The Numen mark belongs to the gallery.
- Hover, horizontal touch gestures and keyboard focus preview a link without activating it. Keep vertical scrolling available. Check the longest translated label at your narrowest supported width.
- To handle a route in your app, listen for `numen:navigate` and call `event.preventDefault()` synchronously. This cancels both the navigation and the local selection. Update the active link from the confirmed route when rendering again. On a failed route change, keep the current page selected.
- Liquid Navigation follows pointer position continuously, including within a single link. Set `data-glide` to adjust the time the trailing edge takes to arrive and `data-tension` to adjust the stretch.
- Floating Dock alternates the accent with a companion hue. Change `--nu-tile-ink` on individual links to set the exact color of each icon. `--nu-settle` controls the lift and return. Keep the link boxes stationary as the tiles move.
- Liquid Navigation generates a second, purely visual text layer from the link labels. If your app changes these labels, remount the bar with the new markup.

## Events

The following custom events bubble from the component root. Subscribe on that root or delegate to the nearest container. Read structured state from `event.detail`.

| Component                               | Event                          | Data and timing                                                                |
| --------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------ |
| Tactile Stepper, Quick Presets, Stepper | `numen:change`                 | Numeric `value` on quantity change                                             |
| Scroll Picker                           | `numen:change`                 | Numeric `value` once the dial settles                                          |
| Direct Entry                            | `numen:change`                 | Numeric `value` on accepted change. Escape restores the prior value.           |
| Stock Selector                          | `numen:change`                 | Numeric `value` on commit. Native `input` drives the preview.                  |
| Case & Unit                             | `numen:change`                 | `value`, `unit` and unchanged total `items`                                    |
| Hold to Confirm                         | `numen:confirm`                | No payload. Fires after a continuous 1.2 second hold.                          |
| Slide to Unlock                         | `numen:unlock`                 | No payload. Fires on completed slide or keyboard activation.                   |
| Search Expand                           | `numen:search`                 | Trimmed `query`                                                                |
| Share Split                             | `numen:share`                  | Selected `channel`                                                             |
| Reactions                               | `numen:reaction`               | Selected `reaction`                                                            |
| Day / Night                             | `numen:theme`                  | Boolean `night`                                                                |
| Play / Pause                            | `numen:play`                   | Boolean `playing`                                                              |
| Toggle Squash, two-state icons          | `numen:toggle`                 | Boolean `value`                                                                |
| Hold to Delete                          | `numen:confirm`                | Fires once after the configured hold. Release early or press Escape to cancel. |
| Tab Pill Glide, Directional Tabs        | `numen:select`                 | Selected `index` and `label`                                                   |
| Navigation bars                         | `numen:navigate`               | `index`, `href` and `label` before navigation. Cancelable.                     |
| Search Rail                             | `numen:select`, `numen:search` | A section `label` or a submitted `query`                                       |
| Origin Menu                             | `numen:action`                 | Chosen `action`                                                                |
| Liquid Heart                            | `numen:like`                   | Boolean `active` and local `count`                                             |
| Shared Element, Accordion Reveal        | `numen:detail`                 | Which `index` changed and whether it is `open`                                 |
| List Cascade                            | `numen:filter`                 | Selected `filter` and visible `count`                                          |
| Chapter Scrubber, Velocity Tilt         | `numen:change`                 | Committed `value` in seconds or percent                                        |
| Toast Stack                             | `numen:dismiss`                | Original `index` and number `remaining`                                        |

In a plain HTML page, read the quantity after the user commits it.

```js
const field = document.querySelector('[data-numen="direct-entry"]');
function updateTotal({ detail }) {
  // Replace this example output with the host's quantity update.
  console.log(detail.value);
}
field.addEventListener('numen:change', updateTotal);
// On teardown, call field.removeEventListener('numen:change', updateTotal).
```

## From demonstration to product

- Buttons outside the table use standard DOM events. Connect actions once. Avoid binding both the custom event and the click to the same operation.
- For loading, cart, download, send, flip, deletion or validation feedback, replace simulated state changes with the host's pending, success and failure states. Keep confirmation separate from authorization.
- Copied, Copy to Check and Copy Icon request clipboard access on activation. Keep their error states, set the intended text, and show success only when the write resolves. Never execute a value just because it was copied.
- Menu to Close emits a toggle. When binding an actual menu, expose its visibility with `aria-expanded` and update focus accordingly. Bind Play to Pause and Mute to real media state and keep failures reversible.
- Undo Countdown uses local example rows only. Connect the undo deadline to your own cancellation flow. Match the user's allowed time window, preserve a recovery option and announce the result.
- Replace example data, progress and settings with values from the host application. Keep the trackpad and touch scroll paths separate from optional drag gestures.
- A quantity control must follow the actual stock, pack size, validation rules and units of its form. Keep any submitted field synchronized. Provide a standard confirmation alternative when a timed gesture is not accessible to all users.
- Preserve CSS and JavaScript reduced-motion checks. Test sticky hover after a touch, pointer cancellation, pressing Escape, tabbing away and rapid input.
