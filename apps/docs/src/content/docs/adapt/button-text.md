---
title: Keep white button text
description: Override the label color and accept the reported contrast.
---

```ts
const system = createDesignSystem({
  brand: { primary: { color: '#6366f1', onSolid: '#ffffff' } },
});

for (const issue of system.issues) {
  console.warn(issue.message);
}
// light: primary.onSolid on primary.solid is 4.46:1, below 4.5:1
// dark: primary.onSolid on primary.solid is 4.46:1, below 4.5:1
```

Themeform uses your label and reports each pairing that fails. It never replaces a value you set. Ratios are rounded down, so a failure never prints as a pass.
