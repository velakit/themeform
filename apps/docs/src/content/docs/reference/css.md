---
title: CSS variables
description: Names and structure of the generated CSS.
---

```css
:root,
.light {
  color-scheme: light;
  --tf-primary-source: #2563eb;
  --tf-primary-50: /* … */;
  --tf-surface-canvas: /* … */;
  --tf-primary-solid: var(--tf-primary-source);
  --tf-primary-text: var(--tf-primary-700);
}

.dark {
  /* the same names, solved for dark */
}
```

| Pattern                | Example                |
| ---------------------- | ---------------------- |
| `--tf-<family>-source` | `--tf-primary-source`  |
| `--tf-<family>-<step>` | `--tf-neutral-200`     |
| `--tf-<family>-<role>` | `--tf-danger-on-solid` |
| `--tf-surface-<name>`  | `--tf-surface-raised`  |
| `--tf-content-<name>`  | `--tf-content-muted`   |
| `--tf-border-<name>`   | `--tf-border-control`  |
| `--tf-ring`            |                        |

Both blocks declare every variable. A `.light` or `.dark` element therefore works anywhere, including inside the other mode.

If you define your own variable from a Themeform one, declare it on `:root, .light, .dark`. On `:root` alone it keeps its light value inside a nested `.dark` element.

Modes follow a class. Themeform does not read the system preference yet.
