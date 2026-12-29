# shadcn demo

Unmodified shadcn/ui components in two styles, themed by Themeform's CSS variables. Switch to the shadcn default to compare.

```sh
bun run --filter @velakit/themeform build
bun run --filter shadcn-demo dev
```

- `src/kits/nova` and `src/kits/rhea` come from the shadcn CLI 4.24.1. Only import paths differ. Do not edit them. They are MIT-licensed; see [LICENSE.md](src/kits/LICENSE.md).
- `src/globals.css` is the CLI's own output. `src/theme.css` is written by `scripts/theme.ts`.
- `src/main.css` loads the theme after the project's styles, as the docs tell users to do.
