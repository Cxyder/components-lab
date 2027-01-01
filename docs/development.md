# Developing Numen Components

Each control is defined once in `src/`. The builder creates browser-ready source, standalone examples and the collection used by [Numen Components](https://numenatelier.it/components). The installer ships a verified copy of the standalone files alongside the skill.

## Local checks

Use Node.js 20 or later for the library and a Node.js release supported by the Skills CLI for installation. The Playwright and Prettier versions are pinned in the lockfile. The package is marked private to avoid accidental npm publication.

```sh
npm ci
npm test
npx playwright install chromium firefox webkit
npm run test:browser
```

Run a single engine with `npm run test:browser -- webkit`. Open a generated file in `dist/` directly to interact with it. Tests replace the system clipboard with an in-page stub.

## Add or change a control

1. Choose a stable lowercase ID. It becomes the URL fragment, filename, style scope and keyframe prefix.
2. Edit one family under `src/buttons/`, add a quantity selector in `src/inputs.mjs`, or choose an appropriate module in `src/interactions/` for panels, icons and navigation. The five navigation examples in `navbars.mjs` share link behavior from `nav-motion.mjs`. Each export includes only the motion functions it uses. Write semantic markup, local styles and a self-contained `init(root)`. Use `&` for the root and `NU_` for prefixed keyframes. Move gestures receive a frame-coalesced pointer helper. The optional `setup(root)` hook shares a self-contained gesture, such as the segmented selector in Quick Presets and Case & Unit.
3. Use the scoped palette from `src/palette.mjs`. Choose `--nu-accent` for surfaces, `--nu-ink` over that color, and `--nu-on-light` or `--nu-on-dark` for foregrounds. The builder includes only the companion tokens the control uses. For new dials, register a numeric range in `src/tuning.mjs`. Choose a CSS variable for a style or a numeric data attribute for a behavior. Keep defaults and documented units consistent.
4. Describe the component in `scripts/sync-skill.mjs` and update its event notes, tests and counts. Check keyboard navigation, touch, reduced motion and more than one copy of the same control.
5. Regenerate the bundle and verify it before committing.

```sh
npm run sync:skill
npm test
npm run test:browser
```

The sync command builds the collection, updates `skills/numen-components/assets/components/`, and writes the local skill catalog and license. Never edit generated examples by hand. If retiring an example, remove the corresponding packaged file explicitly. Tests detect extra files as well as missing or stale ones.

## Distribution

- `npm run build` generates `dist/collection.mjs` and one HTML file per component. The showcase imports the generated module for its live examples, source tabs and downloads.
- `npm test` rebuilds and compares the distributable files with the checked-in skill. It verifies stable identifiers, scoped examples, motion preferences, local references and the license in every export.
- `npm run test:browser` exercises the exported files in Chromium, Firefox and WebKit. It tests drag cancellation, held steps, keyboard operation, menu selection, reversible toggles, countdowns and commit counts. The navigation tests distinguish preview from activation, exercise real anchors and cancelable routing, and check reduced motion during a transition. Chromium and WebKit also run touch tests.
- The standalone files contain the component root, its styles, initialization and one MIT notice. The page shell only centers the demo. When integrating a component, bring over just the root, its styles, the initializer and the notice.
