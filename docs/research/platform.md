# Platform track: token infrastructure, ontologies, web platform, regeneration, agent tooling

Date 2026-12-22. Labels: VERIFIED (ran it or read shipped source), DOCUMENTED, INFERRED.
Reproduction material sits beside this file: `tok/strat.mjs`, `tok/strat2.mjs`, `tok/sd.mjs`, `tok/terrazzo.config.mjs`, `tok/panda/`, `bundlers/`, `shad/`, `cfg/`, `raw/`.
Several documentation pages were read through a summarising fetch tool; quotations from those are treated as DOCUMENTED, not checked character by character.

## 0. Decisions

| Area | Decision |
|---|---|
| Color solving, constraint graph, ontology, adapters | OWN |
| CSS serializer | OWN (small; mode scoping is the product's correctness problem) |
| DTCG 2025.10 + resolver file | REUSE as an export format, not as the internal model |
| Terrazzo, Style Dictionary | Interop targets, not dependencies. Terrazzo is the fallback if owning a serializer becomes a burden |
| Config loading | REUSE jiti (or c12 if layered config is wanted) |
| Drift check, manifest | OWN (`check`), copying Panda's UX |
| Token-misuse lint | REUSE existing linters; ship config/preset, not a linter |
| DESIGN.md / DTCG import from Figma / MCP server | DEFER, except a cheap generated DESIGN.md block |

CSS default: explicit per-scope declarations, with the alias block repeated on every mode scope. Do **not** default to `light-dark()` yet, for a build-tool reason rather than a browser reason (section 1.3).

## 1. Token infrastructure

### 1.1 DTCG
- Stable version is 2025.10, a Final Community Group Report of 2025-10-28, not a W3C Standard, with Format, Color and Resolver modules. No later stable version was found. DOCUMENTED https://www.designtokens.org/TR/2025.10/ . A newer draft dated 2026-09-08 says not to implement it. https://www.designtokens.org/tr/drafts/resolver/
- Color: an object with `colorSpace` (14 spaces, including oklch and display-p3), `components`, optional `alpha`, optional 6-digit `hex` fallback. No mix/derive/modify function is defined. DOCUMENTED https://www.designtokens.org/TR/2025.10/color/
  Consequence (INFERRED): "this alias at 50% alpha" and "chosen to reach 4.5:1 on X" cannot be expressed in standard DTCG. Put constraint provenance in `$extensions`; export resolved alpha colors.
- Resolver: sets, modifiers with contexts, `resolutionOrder`; aliases are resolved only after merging. DOCUMENTED (draft page above; same mechanism in https://www.designtokens.org/TR/2025.10/resolver/, which I did not read separately). This is the right semantics for us: write semantic aliases once, swap primitives per mode. It says nothing about CSS scoping, which is where output breaks.
- "Supported by" claims are looser than they sound. The announcement names Style Dictionary, Tokens Studio and Terrazzo as reference implementations (https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/), yet Style Dictionary's own page says 2025.10 lacks full support (https://styledictionary.com/info/dtcg/) and resolver support is still an open checklist item in issue #1590 (https://github.com/style-dictionary/style-dictionary/issues/1590).

### 1.2 Tools
Versions, dates and install sizes VERIFIED from npm/GitHub on 2026-12-22 (`raw/npm.txt`). Install size is a fresh `npm install` with all dependencies.

| Tool | Version, last release | Stars | Install | References kept across modes | Resolver | Could it be our compiler? |
|---|---|---|---|---|---|---|
| Style Dictionary | 5.8.1, 2026-12-16 | 4,952 | 94 pkgs, 58 MB | Yes with `outputReferences`; one instance per mode; filtering to changed files produces the nested bug | No, open | No. Mode handling would be ours anyway |
| Terrazzo | 2.11.0, 2026-11-27 | 514 | CLI 50 pkgs, 72 MB; parser alone 12, 19 MB | Yes, per permutation | Yes, ran it | Closest fit. Best plan B |
| Tokens Studio sd-transforms | 2.0.3, 2025-12-10 | 253 | not measured | Inherits Style Dictionary | not verified | No, it is a transform pack |
| Tokens Studio Figma plugin | 2.13.5, 2026-11-30 | 1,640 | n/a | not tested | not tested | No, a Figma-side interop target |
| Panda | 2.8.0, 2026-12-21 | 6,285 | 46 pkgs, 35 MB | Yes, but shows the nested bug | n/a | No, a styling framework. Best CLI prior art |

Extension points: Style Dictionary has transforms, formats, filters, preprocessors, actions. Terrazzo has plugins with a transform and a build stage, `permutations[].prepare()` for selectors, custom `transform`, `variableName`, `include/exclude/only`, P3/Rec2020 output and `@property` generation. VERIFIED from shipped source and types. One relevant open Terrazzo bug concerns alias descriptions under permutations: https://github.com/terrazzoapp/terrazzo/issues/909

Why not build on Terrazzo now (INFERRED): it takes tokens in and prints CSS. Our hard parts are upstream (solving) and in scope placement, which `prepare()` leaves to the caller. It would save perhaps a few hundred lines of printing for tens of MB of dependencies and exposure to its planned 3.0 removals (its source marks `modeSelectors` and `baseSelector` deprecated).

**Figma variables.** Native JSON import/export in DTCG format exists. Color import accepts only sRGB and HSL; dimensions must be px; one file per mode; cross-collection aliases need the `com.figma.aliasData` extension. DOCUMENTED https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables
An OKLCH/P3 DTCG export will therefore not import cleanly. A Figma target must be a separate sRGB, per-mode export. Not tested in Figma.

### 1.3 The nested `.dark` problem, run
Fixture: primitive -> semantic -> component alias. A page with a `.dark` island, a `.light` island inside it, and a consumer variable `:root{--app: var(--sem)}`. Chromium 161, Firefox 162.0.1, WebKit 27.2 via Playwright. All three agreed on every case. VERIFIED (`raw/strategies.txt`, `raw/strategies2.txt`).

Cause: `var()` is substituted where the custom property is *declared*; descendants inherit the result. An alias on `:root` is already resolved to the light value before `.dark` redefines the primitive.

Results with a light root:

| Strategy | dark island | light inside dark | consumer `:root` alias in dark island |
|---|---|---|---|
| S1 only primitives in `.dark` | WRONG | ok | WRONG |
| S2 repeat everything in `.dark` | ok | WRONG | WRONG |
| **S3 alias block on `:root,.light,.dark`** | ok | ok | WRONG |
| S3 + consumer declares aliases on the same scopes | ok | ok | ok |
| S4 `light-dark()` primitives + `color-scheme` per scope | ok | ok | **ok** |
| S4 with the primitive registered by `@property` as `<color>` | WRONG | ok | WRONG |
| S4 but `color-scheme` missing on `.dark` | WRONG | ok | WRONG |
| **S4 after Lightning CSS lowering** | **WRONG** | ok | WRONG |
| S9 `light-dark()` + aliases on all scopes, native | ok | ok | ok |
| S9 after lowering | ok | ok | WRONG |
| Aliases on `*` | ok | ok | WRONG |

("ok" for the light island under S1 is accidental: everything stays light.) When `.dark` is on `<html>`, S1 is right except for `.light` islands, which is why this bug survives in the wild.

Tool behaviour:
- **Panda 2.8.0 emits S1.** `:root` holds the whole alias chain; `.dark` contains only the redefined token. Its docs do not mention nested color mode on the page I read (https://panda-css.com/docs/theming/tokens).
- Style Dictionary emits S2 if every token is written per mode; S1 if you filter to the dark source file.
- Terrazzo emits S2 for full permutations; S1 with `include` or `only`. Selector choice is yours, so S3 is reachable.

**The decisive finding: default bundlers break `light-dark()`.**
- Vite 8.4.5 default `vite build` rewrites it to `--lightningcss-light/dark` variables; `vite dev` does not, so dev and production differ. VERIFIED.
- Next.js 16.5.3 rewrites it in both `next build` and `next dev`. VERIFIED.
- Tailwind 4.3.5's own optimiser explicitly excludes this transform. VERIFIED in its source, but Vite/Next still process the result.
- The rewritten form freezes on `:root`, recreating the bug. Known and open since 2024: https://github.com/parcel-bundler/lightningcss/issues/821 ; fix PR still open, updated 2026-11-26: https://github.com/parcel-bundler/lightningcss/pull/1287 . Comments there show Esri's design system hitting it in Nov 2026.
- Workarounds that worked: Vite `build.cssTarget` at safari17.5+, `css.lightningcss.exclude: Features.LightDark`, or esbuild minify; Next `browserslist` at chrome 123 / firefox 120 / safari 17.5. VERIFIED. Next also has `experimental.lightningCssFeatures.exclude` (DOCUMENTED, https://github.com/vercel/next.js/issues/82559).

**Recommended emission**

    :root, .light { color-scheme: light; --brand-9: ...; }      /* mode values */
    .dark         { color-scheme: dark;  --brand-9: ...; }
    :root, .light, .dark { --solid: var(--brand-9); ... }       /* aliases, once, on every scope */

1. The mode-independent alias block is written once with a selector list. No duplication, references intact.
2. Scopes are config (`scopes: { light: [...], dark: [...] }`); support attribute selectors and a `system` strategy through `prefers-color-scheme`.
3. If semantic *mapping* differs between modes, that alias goes into the mode blocks.
4. Documentation must tell consumers to declare color aliases on the same scopes. Offer a generated selector or put their extensions in config.
5. Offer `strategy: 'light-dark'` as opt-in, still emitting aliases on all scopes, and have `doctor` detect Vite/Next targets that lower it. Revisit the default when PR 1287 ships or both frameworks raise their targets.
6. Never emit `@property` with `syntax:'<color>'` for mode-dependent `light-dark()` tokens.

Order caveat (INFERRED): `:root` and `.dark` have equal specificity, so on `<html class="dark">` the `.dark` block must come later.

## 2. Ontologies

### 2.1 Comparison
Counts VERIFIED by enumerating the current npm packages, unless noted. Counting rules differ by package, so read them as orders of magnitude.

| System | Color tokens | Surfaces / elevation | States | Primitive numbers across modes |
|---|---|---|---|---|
| Material 3 (color-utilities 0.4.0) | ~53 roles, excl. palette keys | surface dim/bright + 5 containers; dark tone 6, containers lighter | state layers, not separate tokens (memory; page did not render) | **Fixed.** Tone = lightness; primary is tone 40 light, 80 dark |
| Radix Colors 3.0 | 12 steps x 31 scales; no semantics shipped | steps 1-2 | steps 3/4/5 and 9/10 | **Adaptive.** Step = job; step 9 is identical in both modes for tested hues |
| Spectrum (15.9.1) | 191 aliases (some opacity/shadow) + 94 semantic + 441 palette | base, layer-1, layer-2, elevated, pasteboard | default/hover/down/key-focus | **Flipped.** gray-25 is #FFF light, #111 dark |
| Carbon (11.88.0) | 235 exports incl. ~80 syntax, plus separate component tokens | layer 01-03, with field/border sets | hover/active/selected per layer | **Fixed** palette; layers step lighter in dark |
| Primer (11.10.1) | 33 bg + 20 fg + 30 border core; 1,918 custom properties overall | default, muted, inset, emphasis, overlay | mostly on control/button tokens | **Neutral flipped**: base neutral-0 = white light, black dark |
| Polaris (9.4.2) | 225 | bg, bg-surface (+secondary/tertiary), bg-fill | hover/active/selected/disabled, repeated per role | not checked; values shipped resolved. React repo archived |
| Atlassian (20.17.0) | 472, of which 100 chart; 213 background | sunken, default, raised, overlay, with paired shadows | hovered/pressed on nearly everything | separate dark-neutral ramp (memory, not checked) |
| Fluent 2 (alpha.25) | 366, of which 150 palette | NeutralBackground1-8 | Hover/Pressed/Selected suffixes | **Fixed.** brand[80] light, brand[70] dark |
| Chakra v3 (3.38.0) | 8 per palette + ~26 global | bg, subtle, muted, emphasized, panel, inverted | none; recipes derive them | **Fixed.** Semantic token picks e.g. 700 light, 300 dark |
| USWDS (3.14.0) | 75 settings (incl. family names) | none | none | Fixed grades; no dark mode found |

### 2.2 Why numbers are fixed or flipped
- Flipped: Primer says neutral scales run in opposite directions so light and dark can share functional tokens without overrides. DOCUMENTED https://primer.style/product/getting-started/foundations/color-usage/ . Number means "distance from background". This supports the owner's rationale.
- Fixed: number means lightness, so contrast can be computed from it. USWDS: a grade gap of 50 gives AA in any family. DOCUMENTED https://designsystem.digital.gov/design-tokens/color/overview/ . Material tone is the same idea.

**Verdict on position B.** Flipping is legitimate and simplifies the alias layer. The mistake is flipping while using the names **50-950**. Tailwind, Chakra and most web developers read 50 as light and 950 as dark in every mode. `bg-brand-100 dark:bg-brand-900` would invert twice, and a flipped `brand` beside stock `zinc` in one Tailwind theme would be incoherent (INFERRED). Options:
1. **Preferred:** flipped ladder with different names, 1-12 or 100-1200. Radix/Spectrum users already read those as adaptive.
2. Fixed 50-950, with the light/dark choice in the semantic layer as Chakra does. Costs mode-specific mappings.
Also, "how much color was mixed in" does not describe the scale's dark end, where the ink direction dominates, and does not itself predict contrast. Define the step by role or contrast.

### 2.3 Roles that recur
Background/surface tiers; default/muted/disabled text; default/strong border; focus; per intent a strong fill, text on it, a soft fill, colored text, a border. Guidance on layers: Atlassian pairs each surface with its shadow and makes higher surfaces lighter in dark (https://atlassian.design/foundations/elevation/); Carbon alternates two values in light and steps lighter in dark (https://carbondesignsystem.com/elements/color/overview/). Primer forbids using base colors directly. Chakra ships only 8 roles per palette and is widely usable.

### 2.4 The brief's ontology
Per family it has 12 roles. With 8 families that is ~96 plus globals: **moderate in total, slightly heavy per family, and thin in the globals**.

Merge or drop:
- `onSubtle` into `text`: Primer uses one foreground on both page and muted fill. Solve one color against surface *and* all subtle states. Keep `onSubtle` only as an override or if the solver cannot satisfy both.
- Per-family `focusRing`: default to an alias of `focus.ring`. Most systems have one or two focus colors; Chakra is the exception.

Missing:
- `surface.raised/overlay/sunken` semantics plus `scrim` and shadow colors. Dark elevation needs lighter surfaces.
- `border.control` (3:1 against adjacent surfaces) distinct from decorative `border.default`. This is where WCAG 1.4.11 lives. Radix light step 8, its strong interactive border, measured only 1.9-2.4:1 against step 1 in six hues (VERIFIED).
- `selected`, `disabled`, `content.inverse`/`surface.inverse`, `link`.

Naming: `active` is read as pressed by some systems and selected by others. Use `pressed` and `selected`. `text` inside a family beside global `content.*` is two words for one concept; pick one. "accent" as a *brand color input* collides with shadcn's `accent` (a hover fill) and Primer's (the main interactive color); adapters must not name-match.

The brief's own example refutes a naive on-color rule: `#6366F1` is 4.47:1 with white and 4.70:1 with black. White **fails** AA. VERIFIED. Position D (exact source) plus position F (AA) forces black text on indigo, a different solid step in the mode, or a declared exception. Users will expect white. This needs a product decision, not an algorithm.

## 3. Platform

Browser data VERIFIED from `web-features` 3.51.0 and MDN BCD 8.1.14. Current stable: Chrome 159, Firefox 162, Safari 27.3.

| Feature | Chrome / Firefox / Safari | Baseline | Use in output |
|---|---|---|---|
| `color-mix()` | 111 / 113 / 16.2 | widely, 2025-11 | Free to use. Always name the space; optional-space form is newer |
| oklch | 111 / 113 / 15.4 | widely | Emit directly; `format: 'hex'` option |
| `light-dark()` colors | 123 / 120 / 17.5 | widely, 2026-11-13 | Opt-in, see 1.3. Image form newer (150/150/27) |
| relative color | 125 / 128 / 18 | newly, 2024-09 | Consumer utilities, not core tokens |
| `@property` | 85 / 128 / 16.4 | newly, 2024-07 | Avoid by default |
| `contrast-color()` | 147 / 146 / 26 | newly, 2026-04 | Consumer utility only |
| style queries | 111 / 151 / 18 | newly, 2026-05 | Not needed; host element itself was not matched in my test |
| `backdrop-filter` | 76 / 103 / 18 | newly, 2024-09 | Progressive only |
| `color-gamut` | 58 / 110 / 10 | widely | P3 layer over sRGB base |
| `prefers-contrast`, `forced-colors` | 96/101/14.1, 89/89/16 | widely | Yes, both |
| `prefers-reduced-transparency` | 118 / flag / no | none | Never the only safeguard |
| `if()`, `@function` | 137, 139 / no / 27.3 | none | Watch |

### What becomes obsolete
- Black/white text choice: `contrast-color()` replaces it for *runtime-unknown* backgrounds. It returns only white or black, and MDN itself warns mid-tones read poorly (https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/contrast-color). In all three engines it returned black for `#6366F1`; a two-candidate syntax was rejected. VERIFIED. It does not search a hue-preserving color against several backgrounds.
- Hover/active shades and alpha variants: `color-mix()` and relative color can derive these, but with no guarantee the result passes contrast.
- Mode switching: `light-dark()`, once build tools stop damaging it.

What stays valuable at build time: solving one color against many backgrounds and states, gamut mapping, checking alpha composites, reporting failure, and mapping kits. **"Generates a palette from one color" is being commoditised; "proves these pairs and keeps them linked" is not.** (INFERRED)

### Fallback policy
- Base output is plain values and `var()`. Put P3 inside `@supports (color: color(display-p3 1 1 1))` + `@media (color-gamut: p3)`, as Radix ships (VERIFIED). Re-verify contrast for the P3 values. P3 *primitives* must be overridden per mode scope, with aliases following.
- `forced-colors`: do not remap tokens wholesale; ensure focus and control borders exist as real borders/outlines.
- `prefers-contrast: more`: a second solve at a higher target, same alias graph. A cheap, distinctive feature; defer past v1.
- Translucent surfaces: contrast depends on the backdrop, so a blurred surface cannot be certified without bounding what is behind it. Emit an opaque fallback token first, use translucency inside `@supports (backdrop-filter: blur(1px))`, and validate against worst-case light and dark backdrops.

### Tailwind v4
VERIFIED with 4.3.5:
- Plain `@theme { --color-primary: var(--sem) }` writes the alias onto `:root`, recreating the nested bug. `@theme inline` makes utilities use `var(--sem)` directly. The docs explain the same scoping reason: https://tailwindcss.com/docs/theme . **Adapters must use `@theme inline`** for mode-dependent tokens.
- `bg-primary/50` with a `var()` color becomes `color-mix(in oklab, var(--sem) 50%, transparent)` inside `@supports`; the fallback is the **fully opaque** color. Works with `light-dark()` too.
- So opacity modifiers produce colors the solver never saw. Position G is right that adapters must model alpha per kit usage.

## 4. Regeneration and extension

### Evidence
- **shadcn registry is not safe as the only regeneration path.** I put `--primary: hotpink; /* mine */` in a project and ran `shadcn add ./theme.json -y` **without** `--overwrite`. It silently replaced the value in both modes and left my "mine" comment beside it. VERIFIED (4.24.1). References survive as `var()`.
- Second trap: a registry color whose value is `var(...)` was mapped as `--primary: var(--primary)` in `@theme inline`, not `--color-primary`, so `bg-primary` was not generated in a project lacking the usual mapping. With a hex value the mapping was right. VERIFIED. A registry item must therefore ship its `@theme inline` mapping explicitly via `css`, or require an initialised shadcn project.
- An open bug has `apply --only font` deleting `--background`/`--foreground` from user CSS: https://github.com/shadcn-ui/ui/issues/12031 . In-place edits to user stylesheets are fragile even for the tool that owns the convention.
- Panda is the model to copy: fully generated output, config as the only edit point, and `panda check`, which exited 0 when clean and 1 with "stale 2" after I changed the config. VERIFIED.

### Recommended model
1. **Whole-file ownership.** Generated files are never edited and carry a header with tool version, schema version and input hash. The user's CSS gets one `@import`. No managed blocks, no merging. shadcn projects delete the old variable block once, through an explicit `init` step that shows a diff.
2. **Customise in config, by stable token name**, with literal overrides validated and `unsafe: true` + reason for accepted failures.
3. **Escape hatch is CSS**: declarations after the import. Use a cascade layer only as an option: unlayered kit defaults would beat a layered token file (INFERRED from cascade rules).
4. **Eject** = write plain CSS without the header and stop. It is cheap because output has no runtime.
5. **Check in the output** by default. It gives reviewable diffs, works for non-JS consumers, and needs no build plugin. Build-time/Vite integration can come later for watch mode.
6. **`check` in CI**: regenerate in memory, byte-compare, exit 1 on drift, exit 2 on unmet constraints, print a token-level diff with contrast change. Determinism requires no timestamps, fixed float rounding and stable ordering.
7. **Lock behaviour, not a lockfile.** A tool upgrade may change colors. The checked-in CSS already records them. Put an `algorithm: 1` version in config and never change results within it. This is stronger than a lockfile, and I found no tested tool here that does it.
8. Never overwrite a file lacking our header unless `--force`.

### Config loading
Tested on Node 22.22.1 (VERIFIED):

| Config | Native Node | jiti 2.7.0 |
|---|---|---|
| typed, explicit `.ts` imports | works, 25 ms | works, 66 ms |
| extensionless import | ERR_MODULE_NOT_FOUND | works |
| `enum` | ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX | works |

Type stripping is stable from 24.12/25.2 and on by default from 22.18; it ignores tsconfig paths and refuses TypeScript in `node_modules`. DOCUMENTED https://nodejs.org/api/typescript.html
Use **jiti** (one package, 1.7 MB). c12 (8 packages) adds `extends` layering, but its npm `latest` tag is a release candidate, 4.0.0-rc.4, with stable on tag `3x`. Pin deliberately if used. Keep `defineDesignSystem` pure and also export `generate(config)` so the CLI is a thin shell.

## 5. Agent tooling

### Current practice (VERIFIED from packages unless noted)
- Primer ships `DESIGN_TOKENS_SPEC.md` (4,942 words) and a 982-word guide in its npm package, puts "never use raw values" comments and per-token descriptions into CSS, and has an MCP server with `find_tokens`, `get_design_token_specs`, `lint_css`.
- Atlassian: MCP server with token/component search, planning and lint-rule tools. Spectrum: `AGENTS.md`, `llms.txt`, `manifest.json` in the package. Panda: three bundled skills. shadcn: MCP, `docs` and `info` commands, and `@shadcn/lint`.
- **DESIGN.md** (`@google/design.md` 0.5.0, Apache-2.0, ~30k stars): YAML tokens with references, prose, and a CLI with `lint` including WCAG contrast, `diff`, and export to Tailwind/DTCG. Still alpha. `light`/`dark` groups are organisational and "carry no behavior". This is a competitor for "the file agents read" and a free distribution format for us.

### Does it help?
| Source | Result | Weight |
|---|---|---|
| arXiv 2602.11988 | Context files generally did not raise success and cost >20% more; agents do follow instructions; overviews did not help; useful for non-standard practices | Independent, strongest |
| arXiv 2601.20404 | AGENTS.md associated with 28.6% lower median runtime, 16.6% fewer output tokens; 124 PRs, 10 repos | Independent; efficiency, not quality |
| Vercel, Jan 2026 | baseline 53%, skill 53%, skill + instruction 79%, 8 KB AGENTS.md index 100%; skill not invoked in 56% of cases | Vendor, own API; effect shrank for later models |
| Next.js live page | Strong current models 100% with and without; mid models +7 to +18 points | Vendor, current |
| Coinbase/Figma, Sept 2026 | cost -22.5%, tokens -11.5%; three runs; no adherence number | Vendor, tiny |
| Storybook, Mar 2026 | 12.8% better usage, 2.76x faster, 27% fewer tokens; method not given | Vendor, weak |

Links: https://arxiv.org/abs/2602.11988 , https://arxiv.org/abs/2601.20404 , https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals , https://nextjs.org/evals/agents-md , https://www.figma.com/blog/how-coinbase-used-code-connect-to-shrink-token-costs/ , https://storybook.js.org/blog/storybook-mcp-for-react/

I found no controlled, independent study of token manifests or design-system skills improving visual or token correctness. An Indeed benchmark (1,056 prompts) looked relevant but is paywalled.

**Reading:** a skill alone is the weakest channel, because it may not load. Put a 10-15 line, opt-in snippet in AGENTS.md: where tokens are, pairing rules, "edit config, not output", "run `check`". Use a skill for *procedures* (add a brand color, resolve a failed constraint, migrate a theme). Put one-line role comments in the CSS. Ship `--json` on every command; that removes most need for an MCP server.

### Linting token misuse
Already covered for Tailwind v4: `@shadcn/lint` (no-raw-colors, no-arbitrary-values, no-restyle; ESLint and Oxlint; 3.9k stars) and `@evilmartians/design-lint` (reads token CSS, flags raw/palette colors, undefined tokens, local dark branches). Plain CSS: `stylelint-declaration-strict-value`. Atlassian and Primer have own plugins. READMEs read; linters not run.
Gap: I saw none in those READMEs that checks **pairing**, for example `bg-primary-subtle text-on-primary`. We own the pairing data, so emit a machine-readable `pairs` manifest first; consider a lint rule later.

## 6. Reuse / own / defer

**Reuse:** jiti; a color library (other track); DTCG 2025.10 shapes for export; existing linters through a documented preset; shadcn registry as an *optional* first-install channel.

**Own:** token graph with constraints; solver; CSS serializer with scope strategy; adapters; `generate`, `check`, `explain <token>`; pair manifest; algorithm versioning.

**Defer:** Figma export; MCP server; DTCG import; Style Dictionary/Terrazzo plugins; `prefers-contrast` themes; typography/spacing; build plugins; `light-dark()` as default.

Minimum serializer tests: nested dark in light, light in dark, `.dark` on root, consumer alias, Tailwind opacity, each in three engines, and through Vite and Next production builds.

## 7. Contradictions to the brief

1. **B is half wrong.** Flipping has solid precedent; doing it under the names 50-950 does not. Rename the steps or fix them.
2. **C is slightly heavy per family and incomplete globally.** Merge `onSubtle`, alias `focusRing`; add control border, scrim, elevation, selected, disabled, inverse, link.
3. **D and F conflict on the headline example.** `#6366F1` with white is 4.47:1.
4. **"Reference-preserving" is not a sufficient differentiator.** Style Dictionary, Terrazzo and Panda all preserve references. Panda proves preservation alone can be *incorrect* in nested scopes. The defensible claim is "references that resolve correctly in every scope and through your bundler".
5. **The "nobody offers a CLI" claim ignores adjacent tools.** `@google/design.md` already lints contrast and references and exports Tailwind/DTCG, though it does not solve colors as far as its README shows. Direct competitors belong to another track.
6. **Agent skill as first-class deliverable:** keep, but the evidence favours a short AGENTS.md block plus enforceable checks over a skill.
7. **A (extensible infrastructure) is premature.** The generic layer is well served by healthy tools. Build a color compiler with a clean export.
8. **H holds**, with an addition: consumer aliases on `:root` break in nested scopes, so "consumers own app tokens" needs a scope rule or config-declared extensions.

## 8. Not checked
- Real Safari and older engines; results come from Playwright WebKit and the versions above.
- Angular, Webpack, Parcel, Remix pipelines. Spartan users are on Angular, so its CSS pipeline needs the same test.
- Shadow DOM and portals. Portals mounted on `<body>` leave a `.dark` island (known DOM behaviour, not tested).
- Figma round trip; Tokens Studio resolver support; running the linters or MCP servers.
- Terrazzo's documentation site refused the fetch (HTTP 403); findings come from its shipped source.
- Material's role page did not render; roles come from its source. Items marked "memory" are unverified.
- Real-world share of nested theme islands. If tiny, S3 still costs nothing, but it should not lead the marketing.
