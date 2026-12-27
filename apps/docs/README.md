# Themeform docs

Astro Starlight site, deployed to GitHub Pages under `/themeform/`.

```sh
bun run --filter @velakit/themeform build   # the site imports the built library
bun run --filter docs dev
```

Content lives in `src/content/docs`. The playground is in `src/components/playground`.

The site has no palette of its own: `src/lib/site-theme.ts` generates its colors with Themeform, and `src/styles/theme.css` maps them to Starlight.
