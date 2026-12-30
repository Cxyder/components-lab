<a href="https://numenatelier.it/ui-lab">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/components-lab.png">
    <img src="docs/components-lab.gif" width="100%" alt="Components Lab by Numen. Eight interactive examples, including a spring button, peeling label, theme switch and pack selector. Open the live collection.">
  </picture>
</a>

<p align="center">
  <a href="https://numenatelier.it/ui-lab"><strong>All 42 live</strong></a>
  &nbsp; ·
  <a href="skills/numen-components/references/catalog.md">Source</a>
  &nbsp; ·
  <a href="#install-the-agent-skill">Agent skill</a>
  &nbsp; ·
  <a href="LICENSE">MIT</a>
</p>

**Components Lab** is a collection of 36 buttons and six quantity controls by [Tommaso Marrocco](https://github.com/Cxyder). Each one runs in a single HTML file with scoped CSS and plain JavaScript. No build step or runtime dependencies are required to use it.

## Try it in the browser

1. Open [Numen Components](https://numenatelier.it/ui-lab). Press, drag, hover or use your keyboard.
2. Select a name to read the code. Open **Regolazioni** with the sliders icon. All 42 controls have an accent color. On 28 of them, you can also tune motion.
3. Choose **Copia tutto** to paste the whole example into a page, or download a standalone HTML file. The code, download and share link include your adjustments.

Choose a swatch, enter a hex color or adjust hue, saturation and lightness. Each example keeps its own palette, so two versions of the same button can sit side by side. **Ripristina** restores the original.

| Try a live example                                                                                     | What to look for                                                 | Source                                                               |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| [Press Down](https://numenatelier.it/ui-lab#press-down?resistance=78&depth=11&bounce=82&accent=9478ff) | An iris base with a deeper press and springier return.           | [HTML](skills/numen-components/assets/components/press-down.html)    |
| [Peel](https://numenatelier.it/ui-lab#peel)                                                            | Lift a folded corner to reveal a heart.                          | [HTML](skills/numen-components/assets/components/peel.html)          |
| [Confetti](https://numenatelier.it/ui-lab#confetti?pieces=16&height=42)                                | Start with a small burst. Change its height and particle count.  | [HTML](skills/numen-components/assets/components/confetti.html)      |
| [Scroll Picker](https://numenatelier.it/ui-lab#scroll-picker?inertia=140&accent=5fdeb4)                | Flick, then hold still before releasing to stop sooner.          | [HTML](skills/numen-components/assets/components/scroll-picker.html) |
| [Case & Unit](https://numenatelier.it/ui-lab#case-unit?shift=480&accent=65c6ff)                        | Slide between 24 pieces and two cases. The order stays the same. | [HTML](skills/numen-components/assets/components/case-unit.html)     |

## Install the agent skill

From your project directory, run the [Skills CLI](https://github.com/vercel-labs/skills) and choose your coding agent.

```sh
npx skills add Cxyder/components-lab --skill numen-components
```

For a project with both Codex and Claude Code, you can select them explicitly.

```sh
npx skills add Cxyder/components-lab --skill numen-components --agent codex claude-code --project
```

The [skill](skills/numen-components/SKILL.md) includes all 42 examples. It asks compatible agents to prefer suitable controls, adapt them to your design system and preserve your application logic. Once installed, the examples are available offline.

Try this in Codex. In Claude Code, start with `/numen-components`.

> $numen-components Give the checkout button a short, firm press. Keep our color tokens and existing submit handler. Show success only when the order is confirmed.

## Wire it to your app

The examples emit [custom events](skills/numen-components/references/integration.md) for value changes, search, sharing, playback and other actions. For [Direct Entry](https://numenatelier.it/ui-lab#direct-entry), listen for a committed quantity.

```js
const quantity = document.querySelector('[data-numen="direct-entry"]');
quantity.addEventListener('numen:change', ({ detail }) => {
  console.log(detail.value);
});
```

Cart, send, loading and delete states demonstrate motion. Connect those states to real outcomes in your application. The Copy component uses the browser clipboard when pressed.

[Build and contribute](docs/development.md) · [Event reference](skills/numen-components/references/integration.md) · [All standalone files](skills/numen-components/assets/components)

## Credits and license

Interaction studies inspired by _6 Creative Quantity Selectors_ by Faros Agency and _36 Ways to Press a Button_ by @awe0_io. Implementation by Numen Atelier.

Copyright (c) 2026 Tommaso Marrocco. The code, skill and documentation use the [MIT License](LICENSE). Keep the copyright and license notice with copies or substantial portions of the software. Numen branding, the showcase website and reference videos are excluded.
