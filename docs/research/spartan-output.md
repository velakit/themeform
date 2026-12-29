# Output format: a Spartan theme as CSS variables only

Date: 2026-12-29. Source read: spartan-ng/spartan at `bbdfe3c`, CLI and brain 1.11.3. Run: Angular 22.3, Tailwind CSS 4.3.5, Chrome.
Labels: **V** verified (ran it or read the source), **I** inferred.
Pairings are counted in [shadcn-pairings.md](shadcn-pairings.md).

## What a project has

- `components.json` holds `componentsPath`, `style` and `importAlias`. Styles: nova, vega, lyra, maia, mira, luma. The generator falls back to vega. (V)
- The init generator writes colors into `src/styles.css`: light under `:root`, dark under **`:root.dark`**. shadcn/ui uses `.dark`. (V)
- Color utilities come from `@spartan-ng/brain/hlm-tailwind-preset.css`, which already maps every `--color-*`. (V)
- The theme generator looks for `styles.css` in the source root by name first, and reads `angular.json` only if there is none. An extra `main.css` does not redirect it. (V, source)

## Load order (V: built with Angular, read in Chrome)

| Setup | Result |
|---|---|
| Entry `main.css` importing `styles.css`, then `theme.css` | Theme wins in both modes; `bg-success` and `text-primary-text` exist |
| `styles.css` and `theme.css` listed separately in `angular.json` | Order is kept, but `bg-success` and `text-primary-text` are **not generated** |

A theme that declares dark values only under `.dark` loses to `:root.dark` in any order (cascade rule, I). The output therefore declares `.dark, :root.dark`.
Read in Chrome with only the built stylesheet: `--background` is `#080b11` with the class `dark` and `#f4f7fc` without it, both from the generated file.

## Rendered check

The demo app renders unmodified nova and luma components. Text contrast of 50 elements per mode was measured in Chrome from computed colors:

| Theme | Below 4.5:1 |
|---|---|
| Spartan default, nova | light: delete buttons and badges 3.97 and 3.80, muted text in a selected row 4.35; dark: delete button on a card footer 4.28 |
| `#2563eb`, exact | dark: link button 3.81 |
| `#2563eb`, readable | none |
| `#a6d00b` or `#ffaccb`, exact | light: link button 1.68 and 1.63 |
| `#a6d00b`, readable, expressive, luma | none |

Hovering five button variants: the exact blue drops to 3.69 in light mode, because the button fades to 80%. The checker reports the same pairs.

## Not checked

Safari, Firefox, Nx workspaces, server rendering, Sass entry files.
