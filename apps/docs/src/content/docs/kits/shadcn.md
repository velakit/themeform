---
title: shadcn/ui
description: A complete shadcn/ui theme from your brand color, and a checker for any theme.
---

Themeform writes every shadcn/ui color variable for both modes. Your components stay as they are.

```sh
npm install --save-dev @velakit/themeform
npx themeform init "#2563eb"
npx themeform generate
```

`init` reads your `components.json` and writes this configuration:

```ts
import { defineDesignSystem } from '@velakit/themeform';

export default defineDesignSystem({
  brand: { primary: '#2563eb' },
  outputs: [{ format: 'shadcn', path: 'src/theme.css', style: 'nova' }],
});
```

`style` is the one in your `components.json`, without its `base-`, `radix-`, `aria-` or `sdk-` prefix. Keep it in step: `luma`, `rhea` and `new-york` use some variables differently from the rest.

## Load it after your global styles

Create an entry file, and load that one in your application instead of `globals.css`:

```css
/* main.css */
@import './globals.css';
@import './theme.css';
```

The order matters. `globals.css` still holds shadcn's default colors, and whichever file comes last wins. Put your own overrides after `theme.css`, for both `:root` and `.dark`: an override for `:root` alone also changes dark mode. Leave `components.json` pointing at `globals.css`, so the shadcn CLI never writes into the generated file.

You need Tailwind CSS 4.

## Links and your exact color

shadcn/ui uses one variable, `--primary`, for buttons and for link text. A color that works as a button can be too pale for text, or too dark for it in dark mode.

| `primary`           | Buttons                             | Links and checked controls             |
| ------------------- | ----------------------------------- | -------------------------------------- |
| `'exact'` (default) | Your exact color                    | Your exact color, readable or not      |
| `'readable'`        | A shade of your color, one per mode | The same shade, readable in both modes |

```ts
outputs: [{ format: 'shadcn', path: 'src/theme.css', style: 'nova', primary: 'readable' }],
```

`'readable'` picks its own text color for buttons, so it ignores `onSolid`. If you keep the exact color, use `text-primary-text` for links you write yourself.

## What each variable means here

| shadcn/ui                                | Themeform                                                                                    |
| ---------------------------------------- | -------------------------------------------------------------------------------------------- |
| `background`, `card`, `popover`, `muted` | The four [surfaces](/colors/surfaces/)                                                       |
| `primary`                                | Your brand color                                                                             |
| `secondary`, `accent`                    | Quiet neutrals. Your brand's secondary color is not used                                     |
| `destructive`                            | A shade of `danger` for red text on a light red tint                                         |
| `ring`                                   | Focus ring, 3:1 on every surface                                                             |
| `input`                                  | Control border, 3:1 on every surface. Softer in `luma` and `rhea`, which fill fields with it |
| `chart-1` to `chart-5`                   | Five steps of your brand color                                                               |
| `success`, `warning`, `info`             | Added by Themeform, each with a `-foreground`                                                |

Extra [`colors`](/reference/api/) get CSS variables, such as `--tf-ocean-solid`, but no Tailwind utilities here.

## Check any theme

`themeform check` lists the pairs your own theme fails. In code, `checkShadcn` measures the text and control colors of more than 80 component states, read from the shadcn/ui source, including hover states and see-through layers. It works on themes Themeform did not make: pass `{ light, dark }`, each with every shadcn/ui color variable, named without `--`. Values must be hex or `oklch()`.

```ts
import { createDesignSystem } from '@velakit/themeform';
import { checkShadcn, shadcnValues } from '@velakit/themeform/shadcn';

const system = createDesignSystem({ brand: { primary: '#2563eb' } });
const checks = checkShadcn(shadcnValues(system, { style: 'nova' }), { style: 'nova' });

for (const { id, mode, ratio, passes, faded } of checks) {
  if (!passes && !faded) {
    console.warn(mode, id, ratio);
  }
}
```

On shadcn's own default theme it reports, among others, the light delete button at 3.98:1 and 3.31:1 when hovered. Text needs 4.5:1.

## What still fails

Themeform changes variables only, so a few pairs stay below the minimum.

- **Faded by the component.** Some placeholders are drawn at 50% opacity, and so is the soft halo around a focused field. The checker marks these `faded`: the color itself passes. Focus stays visible in most components, because the border also changes color.
- **`luma` and `rhea`.** Switches that are off, and empty checkboxes and radio buttons, are faint: about 2:1 against the page. The same variable fills whole text fields, and a stronger value would hurt the text in them.
- **`new-york`, dark mode.** One red is both text and the background of white text. The delete button can be slightly short (4.26:1), a hovered delete bubble reaches 3.9:1, and a delete badge that is a link drops to 2.4:1 when hovered.

These numbers are for the default surfaces. If you [set your own](/adapt/backgrounds/), run the checker.
