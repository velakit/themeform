---
title: Quickstart
description: Turn one brand color into light and dark CSS variables.
---

:::caution
Themeform is not published yet. Everything on this page works and is tested. The Spartan output is [planned](/roadmap/).
:::

Install it, then start with your brand color:

```sh
npm install --save-dev @velakit/themeform
npx themeform init "#2563eb"
npx themeform generate
```

`init` writes `themeform.config.ts`, or `.mts` if your project is not marked as an ES module. `generate` writes the theme file it lists, with one block for light mode and one for dark mode. Load that file in your application, then use the variables. Add the `dark` class to an element to switch everything inside it.

```css
.button {
  background: var(--tf-primary-solid); /* exactly #2563eb */
  color: var(--tf-primary-on-solid);
}

.button:hover {
  background: var(--tf-primary-solid-hover);
}

.link {
  color: var(--tf-primary-text); /* not solid: links need their own readable color */
}
```

Using [shadcn/ui](/kits/shadcn/), [Spartan](/kits/spartan/) or [Tailwind CSS](/kits/tailwind/)? `init` finds them and picks the right output.

## Add more colors

```ts
export default defineDesignSystem({
  brand: { primary: '#2563eb', secondary: '#14b8a6', danger: '#dc2626' },
  colors: { ocean: '#0891b2' },
  outputs: [{ format: 'css', path: 'src/theme.css' }],
});
```

Each color becomes a full family with the same [roles](/colors/roles/). Success, warning, danger and info have defaults. Secondary and accent do not: Themeform never invents a brand color for you.

## Tint the backgrounds

```ts
export default defineDesignSystem({
  brand: { primary: '#2563eb' },
  appearance: 'expressive',
  outputs: [{ format: 'css', path: 'src/theme.css' }],
});
```

`appearance` sets how much of your brand the page, cards and menus carry. [Surfaces](/colors/surfaces/) shows the three settings side by side.

## Check the result

```sh
npx themeform preview --open
npx themeform check
```

`preview` shows every color in both modes. `check` is for CI: it fails when the file no longer matches the configuration, and lists color pairs that are too faint. See [Command line](/reference/cli/).

## Use it from code

The same engine is a function without side effects, for themes you create while your application runs:

```ts
import { createDesignSystem, toCss } from '@velakit/themeform';

const system = createDesignSystem({ brand: { primary: '#2563eb' } });
const css = toCss(system);
```

`system.issues` is empty when every promised pairing passes. See [Contrast](/colors/contrast/) for what is promised.
