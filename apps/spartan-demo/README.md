# Spartan demo

Unmodified Spartan components in two styles, themed by Themeform's CSS variables. Switch to the Spartan default to compare.

```sh
bun run --filter @velakit/themeform build
bun run --filter spartan-demo dev
```

- `src/kits/nova` and `src/kits/luma` come from the Spartan CLI 1.11.3 (`componentsPath` and `importAlias` point at one folder per style). Do not edit them. They are MIT-licensed; see [LICENSE.md](src/kits/LICENSE.md).
- `src/styles.css` is the CLI's own output. `src/theme.css` is written by `scripts/theme.ts`.
- `src/main.css` loads the theme after the project's styles, as the docs tell users to do.
