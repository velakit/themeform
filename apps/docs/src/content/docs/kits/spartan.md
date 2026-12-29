---
title: Spartan
description: A complete Spartan theme for Angular from your brand color, and a checker for any theme.
---

Themeform writes every Spartan color variable for both modes. Your components stay as they are.

```sh
npm install --save-dev @velakit/themeform
npx themeform init "#2563eb"
npx themeform generate
```

`init` finds Spartan in your project, reads `components.json` and writes this configuration:

```ts
import { defineDesignSystem } from '@velakit/themeform';

export default defineDesignSystem({
  brand: { primary: '#2563eb' },
  outputs: [{ format: 'spartan', path: 'src/theme.css', style: 'nova' }],
});
```

`style` is the one in your `components.json`. Keep it in step: `luma` uses some variables differently from the rest.

## Load it after your global styles

Create an entry file:

```css
/* src/main.css */
@import './styles.css';
@import './theme.css';
```

Then build that file instead of `src/styles.css`, in `angular.json`:

```json
"styles": ["src/main.css"]
```

Do not list `styles.css` and `theme.css` there separately. Tailwind would build each one alone, and classes such as `bg-success` and `text-primary-text` would not exist.

The Spartan generator keeps writing to `styles.css`, so it never touches the generated file.

## Dark mode

Add the class `dark` to `<html>`, as Spartan expects. Spartan's own dark colors sit under `:root.dark`, which is stronger than `.dark`. Themeform uses both selectors. If you override a variable after `theme.css`, write `:root.dark` for dark mode too.

## Links and your exact color

Spartan uses one variable, `--primary`, for buttons and for link text, exactly like shadcn/ui. The `primary` option decides whether that is your exact color or a readable shade of it. [The shadcn/ui page](/kits/shadcn/#links-and-your-exact-color) explains the choice, and [what each variable means](/kits/shadcn/#what-each-variable-means-here).

## Check any theme

`themeform check` lists the pairs your own theme fails. In code, `checkSpartan` measures the text and control colors of more than 60 component states per style, read from the Spartan source. It also works on themes Themeform did not make.

```ts
import { createDesignSystem } from '@velakit/themeform';
import { checkSpartan, spartanValues } from '@velakit/themeform/spartan';

const system = createDesignSystem({ brand: { primary: '#2563eb' } });
const checks = checkSpartan(spartanValues(system, { style: 'nova' }), { style: 'nova' });

for (const { id, mode, ratio, passes, faded } of checks) {
  if (!passes && !faded) {
    console.warn(mode, id, ratio);
  }
}
```

## What still fails

Themeform changes variables only, so a few pairs stay below the minimum, even with `primary: 'readable'`.

- **Faded by the component.** The soft halo around a focused field, the command placeholder and calendar days outside the month are drawn see-through. The checker marks these `faded`: the color itself passes.
- **`luma`.** Switches that are off, empty checkboxes and the border of empty radio buttons are faint. The same variable fills whole text fields, and a stronger value would hurt the text in them.

These results are for the default surfaces. If you [set your own](/adapt/backgrounds/), run the checker.
