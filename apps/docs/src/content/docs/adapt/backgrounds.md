---
title: Use your own backgrounds
description: Solve every color against the backgrounds your application already has.
---

Pass the backgrounds you have. Themeform uses them exactly and solves text, borders and fills around them.

```ts
const system = createDesignSystem({
  brand: { primary: '#ffaccb' },
  surfaces: {
    dark: { canvas: '#170e18', raised: '#25162a' },
  },
});
```

Surfaces you leave out keep the value from your [appearance setting](/colors/surfaces/#choose-how-much-brand-shows), and still count when the colors are solved.

Themeform throws when a set of surfaces leaves no room for readable text, for example a mid-gray canvas.
