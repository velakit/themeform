# Architecture

## Boundary

**In:** brand colors and optional surfaces. **Out:** resolved light and dark tokens, a contrast report and CSS variables, plain or in the vocabulary of a UI kit.

Themeform owns scales, semantic roles and their contrast. The application owns its components, its own tokens and every pairing outside the contract.

## Flow

```mermaid
flowchart TD
  C[Config] --> P[Parse and validate]
  P --> F[Foundation per mode: surfaces and their distances]
  F --> S[Scales: solve each step for contrast]
  S --> R[Roles: solid, subtle, text, border]
  R --> M[Measure every promised pairing]
  M --> D[DesignSystem]
  D --> A[Adapters: CSS]
```

## Modules

- `domain/` — pure and synchronous: `color` (conversion, WCAG contrast), `surfaces` (foundations), `scale` (targets, path, solver), `family` (roles), `contrast` (measured pairings), `types`. No imports from outside `domain/`.
- `app/` — `config.ts` (validation and defaults) and `design-system.ts` (`createDesignSystem`).
- `adapters/` — serializers from a `DesignSystem` to a target format. They import from `domain/` only and MUST NOT compute colors. `kit.ts` holds what the UI kits share.
- `domain/kits/` — what a UI kit's variables mean in Themeform's terms, and the pairings its components render.
- `app/check-pairings.ts` — measures any theme against a kit's pairings. `check-shadcn.ts` and `check-spartan.ts` bind it to one kit.
- `app/project-config.ts` — types of `themeform.config.ts`.
- `index.ts`, `shadcn.ts` and `spartan.ts` — intentional exports only, one entry point per UI kit. Consumers never deep-import.

The library has no runtime dependencies and uses no Node built-ins, so it runs at build time, on a server and in a browser. The command line is the exception: `src/cli/` may use Node, is compiled with its own `tsconfig.cli.json`, and is never exported.

`src/cli/`: `run` (arguments, commands, exit codes), `load-config`, `project` (configuration to file contents), `files` (compare and write), `init`, `preview`. Only `load-config`, `files`, `init` and `run` touch the outside world.

## Why solve steps against surfaces

Fixed lightness curves pass on the background they were tuned for and fail on others. Themeform measures how far the surfaces are from each other, multiplies that distance into each step's target, and searches for the color that reaches it. The evidence is in [docs/research/color.md](../../docs/research/color.md).
