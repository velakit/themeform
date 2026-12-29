# Roadmap

Each milestone ships with contract tests and updated docs.

## 1. Engine — done

Scales, roles, contrast report, custom surfaces, plain CSS, playground in the docs.

_Acceptance:_ thousands of random brands pass every promised pairing in both modes; the brand color is never changed; an independent color library agrees with the math.

## 2. shadcn output and checker — done

shadcn and Tailwind v4 output. A checker that tests the pairings shadcn components really use, including hover and transparency, on any theme. A demo app that proves it in a browser.

_Acceptance:_ the checker reproduces the known failures of the stock shadcn theme; a generated theme passes in all eight current styles by changing variables only, except for a listed set of limits.

## 3. Command line and preview — done

`themeform.config.ts` with `defineDesignSystem`, and the commands `init`, `generate`, `check` for CI and `preview`.

_Acceptance:_ the packed package installs and runs in ES module, CommonJS and untyped projects without other dependencies; no command replaces a file Themeform did not write.

## 4. Spartan output — done

Spartan output and checker, a `spartan` format in the command line, and an Angular demo app.

_Acceptance:_ a generated theme passes in all six Spartan styles by changing variables only, except for a listed set of limits, and wins over the colors Spartan's generator writes in a real browser.

## 5. First release

Trial in an existing application, an `AGENTS.md` block for consumers, then v0.1.0.

## Later

Watch mode and machine-readable `check` output, if people ask. Transparent and blurred surfaces, P3 colors, DTCG export, more UI kits, end-user color picking, typography and spacing.

## Out of scope

Component libraries, a hosted editor, tokens for one application's domain.
