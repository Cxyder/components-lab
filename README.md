# Numen UI

[Open UI Lab](https://numenatelier.it/ui-lab) · [Try the quantity dial](https://numenatelier.it/ui-lab#scroll-picker) · [Try the peel effect](https://numenatelier.it/ui-lab#peel) · [MIT license](LICENSE)

A collection of 36 buttons and six quantity controls by [Tommaso Marrocco](https://github.com/Cxyder). Each example runs in a single HTML file with scoped CSS and JavaScript. No framework, external assets or runtime dependencies are required.

## Try a control

Open a component on UI Lab. Use **Copia tutto** to paste the whole example into the body of an HTML document. Alternatively, download the HTML file and open it locally. If the host application requires separate files, copy the HTML, CSS and JS tabs and run the script after the markup exists.

For example, [Direct Entry](https://numenatelier.it/ui-lab#direct-entry) accepts a quantity by keyboard or keypad. The check mark commits the value. Escape restores the previous quantity.

```js
const quantity = document.querySelector('[data-numen="direct-entry"]');
quantity.addEventListener('numen:change', ({ detail }) => {
  console.log(detail.value);
});
```

All examples use a dark demonstration surface. Edit the root variables `--nu-accent`, `--nu-light`, `--nu-dark` and `--nu-ease` in the copied CSS to tune the palette and easing. Keep the scope of each component when editing the selectors.

## Events

These custom events bubble from the component root. Every copy keeps its own state.

| Component                   | Event            | Detail                                                               |
| --------------------------- | ---------------- | -------------------------------------------------------------------- |
| Quantity inputs and Stepper | `numen:change`   | Numeric `value`. Case & Unit also supplies `unit` and total `items`. |
| Hold to Confirm             | `numen:confirm`  | Fires after 1.2 seconds of uninterrupted input.                      |
| Slide to Unlock             | `numen:unlock`   | Fires when the handle reaches the end.                               |
| Search Expand               | `numen:search`   | `query`                                                              |
| Share Split                 | `numen:share`    | `channel`                                                            |
| Reactions                   | `numen:reaction` | `reaction`                                                           |
| Day / Night                 | `numen:theme`    | `night`                                                              |
| Play / Pause                | `numen:play`     | `playing`                                                            |

Actions such as submitting, deleting, purchasing and sending are visual demonstrations. Scripts make no network requests. Connect application behaviour through the public events or your own button handlers. The Copy example writes its `data-text` to the clipboard on click and requires the browser's clipboard permission.

## Develop

Use Node.js 20 or newer. The build uses Prettier to format the code people see. Playwright is a development dependency.

```sh
npm ci
npm test
npx playwright install chromium firefox webkit
npm run test:browser
```

- `npm run build` writes one standalone HTML file per example and a portable ES module at `dist/collection.mjs`.
- `npm test` rebuilds the catalogue and checks unique identifiers, scoped markup, motion preferences, standalone files and the code displayed in the lab.
- `npm run test:browser` tries all 42 files in Chromium, Firefox and WebKit. It also checks touchscreen interactions in Chromium and WebKit. Run a single engine with `npm run test:browser -- webkit`.

## Add a component

1. Place button definitions in the appropriate interaction family in `src/buttons/`. Quantity selectors live in `src/inputs.mjs`.
2. Assign a unique, stable `id`. It becomes both the public URL fragment and the style scope.
3. Put markup, local styles and a self-contained `init(root)` in the definition. Use `&` for the root selector and `NU_` for keyframe prefixes. The build replaces both. Keep setup functions free of module-level dependencies so the copied script also works offline.
4. Include keyboard, touch and reduced-motion behaviour. Add a test for the new interaction and update the catalogue counts.
5. Run both test commands. Copy the generated `dist/collection.mjs` into the website's `public/ui-lab/` directory. The website imports this exact module for the live examples, source viewer and HTML downloads. Its layout, routes and branding stay in the website repository.

## Visual references

Interaction studies based on _6 Creative Quantity Selectors_ by Faros Agency and _36 Ways to Press a Button_ by @awe0_io. Implementation by Numen Atelier. The reference videos are excluded.

## License

Copyright (c) 2026 Tommaso Marrocco. The component collection, build scripts, tests and documentation are available under the [MIT License](LICENSE).

You can use the examples in commercial and personal projects. Keep the copyright and license notice with copies or substantial portions of the software. UI Lab includes the notice once at the end of each copied block and in every HTML download.

The Numen name, logos, website and reference videos are outside this repository's license. The `private` flag in `package.json` prevents accidental publication to npm. Use the examples directly or build them locally.
