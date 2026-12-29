---
title: Tailwind CSS
description: A color utility for every token, on Tailwind CSS 4.
---

```sh
npm install --save-dev @velakit/themeform
npx themeform init "#a6d00b"
```

`init` finds Tailwind CSS 4 and writes this configuration:

```ts
import { defineDesignSystem } from '@velakit/themeform';

export default defineDesignSystem({
  brand: { primary: '#a6d00b' },
  outputs: [{ format: 'tailwind', path: 'src/theme.css' }],
});
```

Run `npx themeform generate`, then import the file after Tailwind:

```css
@import 'tailwindcss';
@import './theme.css';
```

Every [role](/colors/roles/) and [step](/colors/scales/) is now a utility:

```html
<button class="bg-primary-solid text-primary-on-solid hover:bg-primary-solid-hover">Save</button>
<a class="text-primary-text">Read more</a>
<p class="bg-surface-raised text-content-muted">Saved a minute ago</p>
```

Themeform's `neutral` steps replace Tailwind's own `neutral-50` to `neutral-950`.

Modes follow the `dark` class, so you rarely need `dark:` for colors. If you use `dark:` for other things, tell Tailwind to follow the class too:

```css
@custom-variant dark (&:is(.dark *));
```

Tailwind CSS 3 is not supported.
