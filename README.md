# Themeform

Workspace for the [`@velakit/themeform`](packages/themeform) library and its [documentation site](apps/docs).

## Layout

```text
apps/docs/           Astro Starlight documentation (GitHub Pages)
apps/shadcn-demo/    Real shadcn/ui components with generated themes
apps/spartan-demo/   Real Spartan components (Angular) with generated themes
packages/themeform/  The npm package
docs/                Decisions, testing, tooling and research
```

## Planning docs

Start with [AGENTS.md](AGENTS.md). Behaviour: [CONTRACT](packages/themeform/CONTRACT.md), [ARCHITECTURE](packages/themeform/ARCHITECTURE.md), [ROADMAP](packages/themeform/ROADMAP.md). Project: [DECISIONS](docs/DECISIONS.md), [TESTING](docs/TESTING.md), [TOOLING](docs/TOOLING.md), [research](docs/research).

## Scripts

```sh
bun install
bun run build        # library, docs, demos
bun run test
bun run check-types
bun run lint
bun run fmt:check
```

## License

MIT
