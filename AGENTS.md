# Agent handover

## Objective and authority

Build Themeform, a library that turns brand colors into accessible design tokens, following the conventions of the other Velakit packages. Work proceeds milestone by milestone. Do not publish, deploy, push or change repository settings without explicit approval.

## Read first

| Document                                                                 | Role                                 |
| ------------------------------------------------------------------------ | ------------------------------------ |
| [packages/themeform/CONTRACT.md](packages/themeform/CONTRACT.md)         | **Authoritative** behaviour          |
| [packages/themeform/ARCHITECTURE.md](packages/themeform/ARCHITECTURE.md) | Module boundaries and data flow      |
| [packages/themeform/ROADMAP.md](packages/themeform/ROADMAP.md)           | Milestones and acceptance criteria   |
| [docs/DECISIONS.md](docs/DECISIONS.md)                                   | What is agreed and what is proposed  |
| [docs/TESTING.md](docs/TESTING.md)                                       | Test matrix                          |
| [docs/TOOLING.md](docs/TOOLING.md)                                       | Workspace, CI, Pages, npm publishing |
| [docs/research](docs/research)                                           | Evidence behind the decisions        |

If documents conflict, report it and propose an amendment. Do not change the contract silently in code.

## Constraints

- One publishable package (`packages/themeform`), one Starlight app (`apps/docs`) and one private demo app per UI kit in a Bun workspace.
- CSS variables only. Never edit, or ask users to edit, a UI kit's components. Do not edit `src/kits` in the demo apps: it comes from the shadcn and Spartan CLIs.
- Zero runtime dependencies. No Node built-ins, I/O or global state in the library; only `src/cli` may use Node.
- `domain/` is pure and imports nothing outside itself. Adapters never compute colors.
- Never change a supplied brand color. Report a conflict instead.
- Measure contrast on final hex values. Never claim a pairing that no test covers.
- Consumer applications are not named in code, docs or fixtures.
- Do not copy third-party palettes or code without a licence review.

## Working method

1. Update the contract and its tests before the behaviour.
2. Keep docs in sync with the tested API. Mark anything unimplemented as planned.
3. Before each commit run: `bun run fmt:check`, `bun run lint`, `bun run check-types`, `bun run test`, `bun run build`, both runtime smoke tests, `node verification/cli-smoke.mjs` and the DOM type check. Report real results only.
4. Keep commits scoped to one concern.
