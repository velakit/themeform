# Themeform

Light and dark design tokens from your exact brand color, with contrast already solved.

> Not published yet. The API can still change.

```ts
import { createDesignSystem, toCss } from '@velakit/themeform';

const system = createDesignSystem({ brand: { primary: '#2563eb' } });

const css = toCss(system); // --tf-primary-solid, --tf-surface-canvas, …
```

- **Your color stays yours.** The main fill is the exact color you supply, in both modes. The text on it adapts.
- **Contrast is measured, not assumed.** Text reaches WCAG 2.2 AA (4.5:1), and control borders and focus rings reach 3:1, on every surface in the theme.
- **Works with your backgrounds.** Pass your own surfaces and every step is solved against them.
- **Speaks shadcn/ui.** `@velakit/themeform/shadcn` writes a complete theme as CSS variables, and checks any theme against the color pairs the components really render.
- **Zero runtime dependencies.** Runs at build time, on a server or in a browser.

Behaviour is specified in [CONTRACT.md](https://github.com/velakit/themeform/blob/main/packages/themeform/CONTRACT.md). Docs: https://velakit.github.io/themeform/

## License

MIT
