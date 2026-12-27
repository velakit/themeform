# Direct competitors, hands-on

Date: 2026-12-22. Labels: VERIFIED (ran it or read the source), DOCUMENTED (its docs say so), INFERRED.

## Verdict

**Do not build the product as pitched. Build narrow, or wrap.** The brief's claim that nobody offers a "zero-config, contrast-resolved, reference-preserving CLI" is false. `@designtools/tokens` does it today: `npx @designtools/tokens --primary "#2563EB"` keeps the exact brand color, emits every semantic token as `var()`, solves light and dark separately, and passed every fill/label, muted-text, ring and input check on all 7 inputs (VERIFIED). At least six more tools overlap heavily.

What I found nobody doing: checking contrast **as the kit's components really use the tokens** (alpha tints, hover opacity, one token as both fill and text), and supporting **Spartan** by name. On shadcn's own "nova" classes, all 8 generators with a shadcn export fail somewhere. That is an adapter/verifier-sized gap, not a design-system-sized one.

## 1. The field

npm and GitHub figures fetched 2026-12-22 (`raw/npm-meta.txt`, `raw/npm-meta2.txt`, `raw/gh-meta.txt`). Downloads include CI and mirrors, so small numbers mean little. "Maint" is npm maintainers.

### The five in the brief
| Tool | License | Latest | dl/wk | Stars | Maint | Note |
|---|---|---|---|---|---|---|
| [@soralabsoss/generator](https://www.npmjs.com/package/@soralabsoss/generator) (Sora Lattice) | MIT | 0.2.0, 2026-08-01 | 25 | 0 | 1 | library only, no CLI |
| [@sveltopia/colors](https://www.npmjs.com/package/@sveltopia/colors) | MIT | 0.3.0, 2026-07-28 | 22 | 0 | 1 | CLI |
| [Ultimate Tokens](https://github.com/kimgranlund/ultimate-tokens) | MIT | repo 1.2.0, pushed 2026-10-12 | generator not found on npm | 1 | 1 contributor | web app and Figma plugin; only an agent plugin is on npm |
| [salt-theme-gen](https://www.npmjs.com/package/salt-theme-gen) | MIT | 1.3.1, 2026-07-11 | 91 | 2 | 1 | library |
| [@coston/design-tokens](https://www.npmjs.com/package/@coston/design-tokens) | MIT | 0.10.1, 2026-07-27 | 873 | 0 | 1 | CLI; GitHub repo is **archived** |

### Discovered, and closer to the product
| Tool | License | Latest | dl/wk | Stars | Maint | Why it matters |
|---|---|---|---|---|---|---|
| [@designtools/tokens](https://www.npmjs.com/package/@designtools/tokens) | MIT since 0.6.0 | 0.19.1, 2026-12-01 | 133 | repo returns 404 publicly | 1 | nearest match; 31 versions since July |
| [@mortimerdev/brandkit](https://www.npmjs.com/package/@mortimerdev/brandkit) | MIT | 0.1.0, 2026-12-05 | 17 | 0 | 1 | shadcn, shadcn-vue, Tailwind, Bootstrap, Vuetify, DTCG |
| [@method-run/idk-themetron](https://www.npmjs.com/package/@method-run/idk-themetron) | MIT | 0.6.0, 2026-12-11 | 186 | 0 | 1 | CLI; shadcn, Bootstrap, MUI, daisyUI, DTCG |
| [hextimator](https://www.npmjs.com/package/hextimator) | MIT | 0.16.0, 2026-12-12 | 1,959 | 9 | 1 | CLI; shadcn and MUI presets, runtime theming |
| [@tonex-dev/cli](https://www.npmjs.com/package/@tonex-dev/cli) | Apache-2.0 | 0.1.0, 2026-06-26 | 3 | 4 | 1 | MCU-based, contrast gate, agent skill |
| [@tenphi/glaze](https://www.npmjs.com/package/@tenphi/glaze) | MIT | 3.5.3, 2026-12-22 | 6,907 | 7 | 1 | contrast solver; you author the roles |
| [@fusion.dev/helix-theme](https://www.npmjs.com/package/@fusion.dev/helix-theme) | MIT | 0.313.2, 2026-12-22 | 10,554 | 0 | 1 | WASM engine for one design system |

### Established or adjacent
| Tool | License | Latest | dl/wk | Stars | What it is not |
|---|---|---|---|---|---|
| [shadcn](https://www.npmjs.com/package/shadcn) create/preset | MIT | 4.24.1, 2026-12-04 | 18.7M | 131k | no custom brand color (below) |
| [tweakcn](https://github.com/jnsahaj/tweakcn) | Apache-2.0 | pushed 2026-09-03 | web app | 10.7k | reports contrast, does not resolve it |
| [Leonardo](https://github.com/adobe/leonardo) | Apache-2.0 | 1.1.0, 2026-02-18 | 24.6k | 2.2k | ramps by ratio; no semantic roles |
| [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) | Apache-2.0 | 0.4.0, 2026-01-21 | 866k | 2.3k | M3 roles only |
| [Material Theme Builder](https://github.com/material-foundation/material-theme-builder) | Apache-2.0 | **archived**, last push 2025-05 | n/a | 594 | |
| [tints.dev](https://github.com/SimeonGriggs/tints.dev) | custom/unspecified | pushed 2026-11-03 | web/API | 1.3k | palette only |
| [uicolors.app](https://uicolors.app/) | commercial | n/a | web | n/a | palette; has a new, undescribed "Tokens" tab |
| [Radix custom palette](https://www.radix-ui.com/colors/custom) | n/a | n/a | web | n/a | 12-step scales only |
| [@wordpress/theme](https://www.npmjs.com/package/@wordpress/theme) | GPL-2.0+ | 5.2.1, 2026-12-16 | 595k | Gutenberg | installed, not evaluated |

The npm keyword searches also returned dozens of single-maintainer 2026 packages in this niche (`raw/npm-search2.txt`). INFERRED: this is cheap to build, and visible adoption is close to nil. The one brand-to-theme tool with community scale is a visual editor (tweakcn).

- shadcn presets cannot hold a brand color: every field, including `theme`, is a fixed enum packed into bits (VERIFIED, [preset.ts](https://github.com/shadcn-ui/ui/blob/main/packages/registry/src/preset/preset.ts)).
- tweakcn has a contrast checker with a 4.5 floor (VERIFIED in `components/editor/contrast-checker.tsx`; app not run).

## 2. Measurements

Script: `scripts/measure.mjs` parses the emitted CSS, resolves `var()` and `light-dark()`, rounds to 8-bit sRGB and computes WCAG 2.x ratios. "Exact" allows 1/255 per channel for `oklch()` print rounding; the floor has a 0.02 allowance. Seven inputs x two modes = 14 cases. Cells are **failures of 14 (lowest ratio)**. Every row is in `raw/measurements.md`.

| Output | Semantics | Primary exact, light/dark of 7 | primary / fg | muted-fg on bg, card, muted | destructive / fg | primary as text on bg | ring on bg (3:1) | input on bg (3:1) |
|---|---|---|---|---|---|---|---|---|
| designtools css | **all var()** | **7 / 4** | 0 (4.77) | 0 (4.67) | 0 (4.49) | 7 (1.02); separate text token: 0 (5.94) | 0 (3.29) | **0 (4.01)** |
| brandkit shadcn | literals | 5 / 3 | 0 (5.17) | 0 (5.18) | 0 (5.17) | 3 (1.53) | 0 (3.19) | **0 (3.41)** |
| brandkit css | 9 var(), 3 literal | 5 / 3 | 0 (5.17) | 0 (5.18) | 0 (5.17) | 3 (1.53); link token: 0 (5.05) | 0 (3.19) | 0 (3.41) |
| tonex shadcn | literals | 0 / 0 | 0 (6.04) | 0 (4.55) | no fg token | **0 (6.05)** | 0 (6.05) | 0 (4.03) |
| themetron shadcn | literals | 0 / 0 | 0 (6.17) | 0 (4.56) | no fg token | **0 (5.32)** | 0 (3.93) | 0 (3.93) |
| hextimator shadcn | literals | 2 / 1 | 0 (8.78) | 0 (7.27) | 0 (8.75) | 7 (1.02) | 7 (1.02) | 0 (17.41, near-black borders) |
| helix | literals | 3 / 0 | 0 (4.50) | 0 (6.55) | 0 (4.50) | 7 (3.29); separate text token: 0 (5.37) | 0 (3.58) | 14 (1.23) |
| Sora css / shadcn | **all var()** / literals | 4 / 6 | 1 (4.46) | 0 (4.63) | 0 (5.19) | 7 (3.02) | 0 (3.02) | 14 (1.44 / 1.14) |
| Ultimate, alias / default | **all var()** / literals | 0 / 0 | 0 (4.53) | 0 (8.08) | 0 (5.78) | 7 (1.36) | 4 (1.36) | 14 (1.32) |
| Salt css | literals | 0 / 0 | 0 (4.50) | 6 (4.41); no muted surface | 0 (4.53) | 0 (4.50) | no ring token | 14 (1.31) |
| Coston init | literals | 4 / 0 | **4 (2.32)** | 0 (5.61) | **7 (3.22)** | 5 (1.60) | 1 (1.60) | 14 (1.19) |
| Sveltopia shadcn | 9 var(), white fg | 4 / 3 | **9 (1.53)** | 0 (5.20) | no fg token | 8 (1.49) | 7 (1.82) | 14 (1.37) |
| shadcn stock neutral (2 cases) | literals | n/a | 0 | 1 (4.35, on muted) | no fg token | 0 | 1 (2.58) | 2 (1.26) |

Reading notes:
- No `destructive-foreground` is right for current shadcn: its nova style puts `text-destructive` on a tint. Section 3 measures that instead.
- A 3:1 input border is a strict reading of WCAG 1.4.11. Stock shadcn fails it too.
- Tools with their own names were mapped by me (`ROLES` in the script). On cards, designtools is measured with its card-specific secondary text token.
- Themetron needs a second `danger` theme or `destructive` equals the action color. I supplied one, so that run is not zero-config.
- Ultimate has no headless entry point. I set its Primary palette from each hex through its own model functions; that glue is mine.
- "Primary exact" is about the `--primary` token. The exact brand also exists elsewhere in the output for all 7 inputs in designtools, brandkit, helix, Sora, Sveltopia and Ultimate (alias mode).

Libraries (`raw/libs.txt`, VERIFIED): MCU TonalSpot and Fidelity never return the exact brand as `primary` (0 of 28); Fidelity keeps it in `primaryContainer` for most inputs. Leonardo hits requested ratios to within about 0.05, and the brand hex appeared in none of the 3 / 4.5 / 7 stops I asked for. `shadcn-custom-theme` crashed on a hex input. tints.dev sits behind a bot challenge, so I did not run it.

### Claims in the brief
| Claim | Result |
|---|---|
| Sora: internal refs, shadcn exporter flattens | **Confirmed** |
| Sveltopia: CLI, var() refs, primary = step 800, hardcoded white | **Confirmed**, and it matters: white on #FACC15 is 1.53:1. For #00FF88, #18181B and #FFACCB, primary is not the brand color in either mode |
| Ultimate Tokens: HCT, 53 roles, optional `aliasPrefix` | **Confirmed**; 53 roles is DOCUMENTED. Alias mode needs its base token layer shipped alongside |
| Salt: flattened | **Confirmed**; it also never keeps the exact brand as primary |
| Coston: init/lint/diff/fix CLI | **Confirmed, but its guarantee is false.** The README says all pairs are AA-enforced; 4 primary and 7 destructive cases fail. Its linter reports a pass because it skips any non-hex value while `init` writes OKLCH (`dist/cli/lint.js`) |
| Nobody advertises Spartan support | **Not contradicted.** No mention in the READMEs and CLIs I read, and web/npm searches found no brand-to-Spartan generator. Spartan's own generator offers five fixed neutrals ([schema](https://github.com/spartan-ng/spartan/blob/main/libs/cli/src/generators/theme/schema.json)) |
| No zero-config, contrast-resolved, reference-preserving CLI | **Refuted** by @designtools/tokens |

## 3. The gap that is real: contrast in use

`scripts/usage.mjs` composites the actual class recipes from shadcn's [style-nova.css](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/styles/style-nova.css). Spartan's nova button uses the same recipes (VERIFIED). Failures of 14; full table in `raw/usage.md`.

| Real usage | tonex | brandkit | themetron | Sora | hextimator | stock (of 2) |
|---|---|---|---|---|---|---|
| destructive button: text on its /10 or /20 tint | 0 | 0 | 7 | 7 | 7 | 1 |
| same, hovered (/20 or /30) | 10 | 14 | 14 | 7 | 8 | 2 |
| primary button hovered (`bg-primary/80`) | 14 | 4 | 11 | 3 | 0 | 0 |
| link button (`text-primary`) | 0 | 3 | 0 | 7 | 7 | 0 |
| focus halo (`ring-ring/50`, 3:1) | 10 | 14 | 10 | 10 | 11 | 2 |

The halo row alone is not a WCAG failure: the button also gets a solid `border-ring`, which brandkit, tonex, themetron and Sora pass in all 14 cases.

**One conflict no algorithm can solve.** shadcn and Spartan use `--primary` as both button fill and link text. Exact brand color as text, on white / on #0A0A0A:

| #2563EB | #FACC15 | #7C3AED | #00FF88 | #18181B | #EF4444 | #FFACCB |
|---|---|---|---|---|---|---|
| 5.17 / 3.83 | 1.53 / 12.93 | 5.70 / 3.47 | 1.34 / 14.76 | 17.72 / 1.12 | 3.76 / 5.26 | 1.75 / 11.33 |

**None of the 7 passes 4.5:1 in both modes.** So "source color always exact", "AA by default" and "maps onto shadcn/Spartan" cannot all hold for `--primary`. The adapter must shift the token in one mode, or change the component's link class. Today's tools split: tonex and themetron shift the brand and pass; designtools and hextimator leave the link failing.

## 4. Feature matrix

Y = yes, P = partial, N = no, ? = not checked.

| | Proposed | designtools | brandkit | themetron | hextimator | tonex | Sora | Sveltopia |
|---|---|---|---|---|---|---|---|---|
| CLI from one color | Y | Y | N | P (JSON file) | Y | Y | N | Y |
| Exact brand kept in output | Y | Y | Y | N | P | N | Y | Y |
| Semantic var() refs | Y | Y | P (css only) | N (shadcn) | N | N | P (css only) | Y |
| Resolved AA pairs, both modes | Y | Y | Y | Y | P | Y | P | N |
| Extra named colors, full family | Y | Y | N | P (child themes) | Y | ? | ? | P (ramps) |
| Fails on bad overrides | Y | Y (`--local`, exit 1) | ? | ? | ? | P (`check`) | P (validator) | N |
| Drift check for CI | ? | Y (`--check`) | N | ? | ? | ? | N | N |
| shadcn names | Y | N (removed) | Y | Y | Y | Y | Y | Y |
| Other kits | Y | Tailwind, DTCG | Bootstrap, Vuetify | Bootstrap, MUI, daisyUI | MUI | M3 JSON | Tailwind, DTCG | Radix, Panda |
| Spartan by name | Y | N | N | N | N | N | N | N |
| Checks alpha/hover usage of the kit | Y | N | N | N | N | N | N | N |
| Agent skill or agent docs | Y | Y | P (DESIGN.md) | Y | Y | Y | Y | ? |

### Better than the proposal today
- **designtools**: exact seed, floors for ring and input, `--check`, `--report`, partial `--merge`, P3, optional APCA, painted sections, generated hover/active.
- **brandkit**: best measured out-of-the-box shadcn result that still keeps the brand exact most of the time.
- **themetron**: theme trees, widest set of kit adapters, a `prefers-contrast: more` layer.
- **hextimator**: runtime multi-tenant theming, color-vision adaptation.
- **tonex**: the strictest shadcn pairs, plus a machine-readable contract for agents.
- **tweakcn**: visual editing and a large community.

## 5. What this says about the positions
- **B (dark scale flips) is not new.** Sveltopia, following Radix, already does it: step 50 is the page background in both modes (VERIFIED).
- **C (own ontology)** largely duplicates designtools' fill / foreground / subdued / subdued-foreground / hover / active. A separate `text` role is right: the three outputs with one (designtools, brandkit css, helix) pass all 14 cases, while single-token tools either fail or shift the brand.
- **D (always exact)** is fine for primitives, but wrong as a promise about shadcn's `--primary` (section 3).
- **E (presets)** exist in hextimator, themetron and tonex. Not a differentiator.
- **F (AA, fail loudly)** is right but common. Coston shows that a claimed guarantee needs an independent test.
- **G (adapters carry usage constraints)** is the only position with clear evidence of an unmet need.
- **H (config as source, docs, agent skill)** is no longer distinctive; most rivals ship agent docs.

## 6. Recommendation

1. **Don't build** another general brand-to-tokens generator. Color math, ramps, DTCG and presets are commodity.
2. **Wrap, for Spartan now.** I aliased the shadcn/Spartan names onto designtools output in 10 lines (`scripts/wrap-experiment.mjs`). Fill, muted, destructive-label, ring and input checks all passed; only `--primary` as link text failed (7 of 14), as predicted. I did not map sidebar or chart tokens, and did not run the usage audit on it.
3. **Build only the missing layer**: a kit adapter and verifier that holds each component recipe (foreground, background, alpha, state), solves tokens against the composited result, resolves the fill/text conflict explicitly, and fails CI. Start with Spartan and shadcn, since they share recipes. It could accept any tool's CSS, which makes the crowded field a feeder instead of a rival.
4. **Contribute** is weak as the main path. designtools' source repo is not publicly reachable, and it deliberately removed shadcn aliases. Brandkit has a public repo and a natural slot for a Spartan exporter, but is 17 days old.

**Risks of wrapping:** designtools is pre-1.0, has one npm maintainer, and puts breaking changes in minor versions. Pin it. MIT allows a fork of the published package.

**Would change my mind toward a full build:** several outside teams saying they tried designtools or brandkit and rejected them for a reason the design fixes, or a hard requirement (Angular schematics, a TypeScript config API) that wrapping cannot meet.

## 7. Not checked
- No output was rendered in a real Spartan or shadcn app. Usage results come from class recipes for the nova style only.
- tweakcn, uicolors, tints.dev, Radix custom and Material Theme Builder were not run. Ultimate's web app was not used.
- @wordpress/theme was not evaluated. Glaze was run for one CLI color only: it needs hand-written roles, so it has no equivalent output.
- Visual quality was not judged. Passing ratios can still look poor (hextimator's near-black borders).
- APCA was not measured, nor were secondary/accent inputs, or malformed colors.

## Files
`scripts/generate.mjs` (runs the tools), `measure.mjs`, `usage.mjs`, `libs.mjs`, `wrap-experiment.mjs`; verbatim outputs in `raw/<tool>/<hex>.css`; tables in `raw/measurements.md`, `raw/usage.md`, `raw/wrap.md`; upstream sources in `raw/sources/`.
