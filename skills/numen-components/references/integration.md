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

## Events

The following custom events bubble from the component root. Subscribe on that root or delegate to the nearest container. Read structured state from `event.detail`.

| Component                               | Event            | Data and timing                                                      |
| --------------------------------------- | ---------------- | -------------------------------------------------------------------- |
| Tactile Stepper, Quick Presets, Stepper | `numen:change`   | Numeric `value` on quantity change                                   |
| Scroll Picker                           | `numen:change`   | Numeric `value` once the dial settles                                |
| Direct Entry                            | `numen:change`   | Numeric `value` on accepted change. Escape restores the prior value. |
| Stock Selector                          | `numen:change`   | Numeric `value` on commit. Native `input` drives the preview.        |
| Case & Unit                             | `numen:change`   | `value`, `unit` and unchanged total `items`                          |
| Hold to Confirm                         | `numen:confirm`  | No payload. Fires after a continuous 1.2 second hold.                |
| Slide to Unlock                         | `numen:unlock`   | No payload. Fires on completed slide or keyboard activation.         |
| Search Expand                           | `numen:search`   | Trimmed `query`                                                      |
| Share Split                             | `numen:share`    | Selected `channel`                                                   |
| Reactions                               | `numen:reaction` | Selected `reaction`                                                  |
| Day / Night                             | `numen:theme`    | Boolean `night`                                                      |
| Play / Pause                            | `numen:play`     | Boolean `playing`                                                    |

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
- Copied calls the browser clipboard on a user gesture and can fail. Preserve its failure path. The other examples work without any external service.
- A quantity control must follow the actual stock, pack size, validation rules and units of its form. Keep any submitted field synchronized. Provide a standard confirmation alternative when a timed gesture is not accessible to all users.
- Preserve CSS and JavaScript reduced-motion checks. Test sticky hover after a touch, pointer cancellation, pressing Escape, tabbing away and rapid input.
