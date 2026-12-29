---
title: Quickstart
description: Turn one brand color into light and dark CSS variables.
---

:::caution
Themeform is not published yet. The engine works and is tested; the command line and the Spartan output are [planned](/roadmap/).
:::

```ts
import { createDesignSystem, toCss } from '@velakit/themeform';

const system = createDesignSystem({ brand: { primary: '#2563eb' } });
const css = toCss(system);
```

`css` holds one block for light mode and one for dark mode. Save it to a file, or put it in a `<style>` element. Add the `dark` class to an element to switch everything inside it.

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

Using [shadcn/ui](/kits/shadcn/) or [Tailwind CSS](/kits/tailwind/)? There is an output for each.

## Add more colors

```ts
const system = createDesignSystem({
  brand: { primary: '#2563eb', secondary: '#14b8a6', danger: '#dc2626' },
  colors: { ocean: '#0891b2' },
});
```

Each color becomes a full family with the same [roles](/colors/roles/). Success, warning, danger and info have defaults. Secondary and accent do not: Themeform never invents a brand color for you.

## Tint the backgrounds

```ts
const system = createDesignSystem({
  brand: { primary: '#2563eb' },
  appearance: 'expressive',
});
```

`appearance` sets how much of your brand the page, cards and menus carry. [Surfaces](/colors/surfaces/) shows the three settings side by side.

## Check the result

`system.issues` is empty when every promised pairing passes. See [Contrast](/colors/contrast/) for what is promised.
