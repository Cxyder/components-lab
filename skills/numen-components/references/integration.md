# Integration notes

Each standalone file initializes every matching root once. A second copy keeps separate state. Syntax such as `data-numen="case-unit"` is a style and behavior scope. Keep it intact, or change all references together.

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

For example, to read a quantity after the user commits it in a plain HTML page:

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
