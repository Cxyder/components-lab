<a href="https://numenatelier.it/en/components">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/components-lab.png">
    <img src="docs/components-lab.gif" width="100%" alt="Numen Components. Eight examples including a liquid heart, a stretching switch and a pack selector. Open the live collection.">
  </picture>
</a>

<p align="center">
  <a href="https://numenatelier.it/en/components"><strong>Try all 79 in English</strong></a>
  &nbsp; ·
  <a href="https://numenatelier.it/components" lang="it"><strong>Provali in italiano</strong></a>
  <br>
  <a href="skills/numen-components/references/catalog.md">Source</a>
  &nbsp; ·
  <a href="#install-the-agent-skill">Agent&nbsp;skill</a>
  &nbsp; ·
  <a href="LICENSE">MIT</a>
</p>

**Numen Components** is a collection of [41 buttons](https://numenatelier.it/en/components#buttons), [9 inputs](https://numenatelier.it/en/components#inputs), [12 interface blocks](https://numenatelier.it/en/components#blocks), [12 animated icons](https://numenatelier.it/en/components#icons) and [5 navigation bars](https://numenatelier.it/en/components#navbar) by [Tommaso Marrocco](https://github.com/Cxyder). Each example runs in a single HTML file with scoped CSS and plain JavaScript.

[Explore the 37 new interactions](https://numenatelier.it/en/components#new) · [Browse the offline catalog](skills/numen-components/references/catalog.md)

## Try it in the browser

1. Open [Numen Components](https://numenatelier.it/en/components). Press, drag, hover or use your keyboard.
2. Select a name to read the code. Open **Settings** with the sliders icon. All 79 controls have an editable accent color. There are 94 motion settings across 65 of them.
3. Choose **Copy all** to paste the whole example into a page, or download a standalone HTML file. The code, download and share link include your adjustments.

Choose a swatch, enter a hex color or adjust hue, saturation and lightness. Each example keeps its own palette, so two versions of the same button can sit side by side. Choose **Reset** to restore the original settings.

| Try a live example                                                                                         | What to look for                                                 | Source                                                               |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| [Press Down](https://numenatelier.it/en/components#press-down?resistance=78&depth=11&bounce=82&accent=9478ff) | An iris base with a deeper press and springier return.           | [HTML](skills/numen-components/assets/components/press-down.html)    |
| [Velocity Tilt](https://numenatelier.it/en/components#velocity-tilt?tilt=21&accent=ffbd4a)                    | Move the slider quickly, then stop to watch its label settle.    | [HTML](skills/numen-components/assets/components/velocity-tilt.html) |
| [Toast Stack](https://numenatelier.it/en/components#toast-stack)                                              | Flick a notice away or use the arrow keys.                       | [HTML](skills/numen-components/assets/components/toast-stack.html)   |
| [Menu to Close](https://numenatelier.it/en/components#icon-menu?tempo=590)                                    | Merge three lines, hold one stroke and open it into an X.       | [HTML](skills/numen-components/assets/components/icon-menu.html)     |
| [Confetti](https://numenatelier.it/en/components#confetti?pieces=16&height=42)                                | Start with a small burst. Change its height and particle count.  | [HTML](skills/numen-components/assets/components/confetti.html)      |
| [Scroll Picker](https://numenatelier.it/en/components#scroll-picker?inertia=140&accent=5fdeb4)                | Flick, then hold still before releasing to stop sooner.          | [HTML](skills/numen-components/assets/components/scroll-picker.html) |
| [Case & Unit](https://numenatelier.it/en/components#case-unit?shift=480&accent=65c6ff)                        | Slide between 24 pieces and two cases. The order stays the same. | [HTML](skills/numen-components/assets/components/case-unit.html)     |

## Navigation bars

<p align="center">
<a href="https://numenatelier.it/en/components#navbar">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/navbars.png">
    <img src="docs/navbars.gif" width="640" alt="Five navigation bars with a raised pill, a magnetic underline, a liquid fill, an expanding label and a floating dock. Try the links in your browser.">
  </picture>
</a>
</p>

- [Floating Pill](https://numenatelier.it/en/components#floating-pill) lifts the active link. A second marker trails the movement.
- [Magnetic Underline](https://numenatelier.it/en/components#magnetic-underline) stretches a line toward the pointer.
- [Liquid Navigation](https://numenatelier.it/en/components#liquid-navigation) tracks the pointer within each link. The leading edge moves first. The trailing edge catches up as you pause.
- [Expandable Navigation](https://numenatelier.it/en/components#expandable-navigation) makes room for the label of the icon you approach.
- [Floating Dock](https://numenatelier.it/en/components#floating-dock) lifts nearby icons and eases them back into place when you leave. Try changing direction before they settle.

The live gallery fills the empty `.nu-sign` slot with the Numen logo. In your own copy you can insert an SVG or image. Leave it empty to give the links the full width.

On touchscreens, slide across the bar to preview and tap to follow a link. With a keyboard, use the arrows to explore, Escape to return and Enter to follow. Replace the sample destinations with your own [routes or section links](skills/numen-components/references/integration.md#navigation).

## Install the agent skill

From your project directory, run the [Skills CLI](https://github.com/vercel-labs/skills) and choose your coding agent.

```sh
npx skills add Cxyder/components-lab --skill numen-components
```

For a project with both Codex and Claude Code, you can select them explicitly.

```sh
npx skills add Cxyder/components-lab --skill numen-components --agent codex claude-code --project
```

The [skill](skills/numen-components/SKILL.md) includes all 79 examples. It asks compatible agents to prefer suitable controls, adapt them to your design system and preserve your application logic. Once installed, the examples are available offline.

Try this in Codex. In Claude Code, start with `/numen-components`.

> $numen-components Give the checkout button a short, firm press. Keep our color tokens and existing submit handler. Show success only when the order is confirmed.

## Wire it to your app

The examples emit [custom events](skills/numen-components/references/integration.md) for value changes, search, sharing, playback and other actions. For [Direct Entry](https://numenatelier.it/en/components#direct-entry), listen for a committed quantity.

```js
const quantity = document.querySelector('[data-numen="direct-entry"]');
quantity.addEventListener('numen:change', ({ detail }) => {
  console.log(detail.value);
});
```

Cart, send, loading and delete states demonstrate motion. Connect those states to real outcomes in your application. The three copy actions write to the clipboard only when pressed. Copy to Check copies a sample command without executing it.

[Build and contribute](docs/development.md) · [Event reference](skills/numen-components/references/integration.md) · [All standalone files](skills/numen-components/assets/components)

## Credits and license

Interaction studies inspired by _6 Creative Quantity Selectors_ and _12 Creative Icon Interactions_ by Faros Agency, _36 Ways to Press a Button_ by @awe0_io, _5 Navbar Designs_ by Tech With Arya and _20 High-Craft UI Effects_. Original code and inline artwork by Numen Atelier.

Copyright (c) 2026 Tommaso Marrocco. The code, skill and documentation use the [MIT License](LICENSE). Keep the copyright and license notice with copies or substantial portions of the software. Numen branding, the showcase website and reference videos are excluded.
