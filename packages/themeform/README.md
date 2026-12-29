# Themeform

Light and dark design tokens from your exact brand color, with contrast already solved.

> Not published yet. The API can still change.

```sh
npm install --save-dev @velakit/themeform
npx themeform init "#2563eb"  # writes themeform.config.ts
npx themeform generate        # writes your theme file
```

Or from code:

```ts
import { createDesignSystem, toCss } from '@velakit/themeform';

const system = createDesignSystem({ brand: { primary: '#2563eb' } });

const css = toCss(system); // --tf-primary-solid, --tf-surface-canvas, …
```

- **Your color stays yours.** The main fill is the exact color you supply, in both modes. The text on it adapts.
- **Contrast is measured, not assumed.** Text reaches WCAG 2.2 AA (4.5:1), and control borders and focus rings reach 3:1, on every surface in the theme.
- **Works with your backgrounds.** Pass your own surfaces and every step is solved against them.
- **Speaks shadcn/ui and Spartan.** `@velakit/themeform/shadcn` and `@velakit/themeform/spartan` write a complete theme as CSS variables, and check any theme against the color pairs the components really render.
- **A command line for CI.** `themeform generate` writes the files, `themeform check` fails when they are out of date, `themeform preview` shows the theme.
- **Zero runtime dependencies.** The library runs at build time, on a server or in a browser. The command needs Node.js 22.18.

Behaviour is specified in [CONTRACT.md](https://github.com/velakit/themeform/blob/main/packages/themeform/CONTRACT.md). Docs: https://velakit.github.io/themeform/

## License

MIT
