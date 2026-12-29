# UI kits and their real theming contracts

Date: 2026-12-22. Labels: **VERIFIED** = I read the source or ran it. **DOCUMENTED** = the docs say so. **INFERRED** = my reasoning.

Sources pinned:
- shadcn/ui `b37b8de` (2026-12-18): https://github.com/shadcn-ui/ui/tree/b37b8de86abf8da35698ac8a0249118959330ed6
- Spartan `bbdfe3c` (2026-12-07): https://github.com/spartan-ng/spartan/tree/bbdfe3c28a5cf187c135bd41b27354355f739848
- Clones of Chakra `da2c108`, daisyUI `6b54204`, Mantine `d0a9be1`, HeroUI `a087f97`, Nuxt UI `657f8f2`.
- npm packages at `latest` on 2026-12-22 for the rest (versions in section 3).

Raw output sits next to this file: `run.txt` (all shadcn/Spartan ratios), `feasibility.txt`, `solve.txt`, `flip.txt`, `other-kits.txt`, `radix.txt`, `map.txt`. Scripts are in `work/`.

**Method.** sRGB WCAG 2.x luminance. Out-of-gamut OKLCH is clipped per channel. Tailwind `/NN` multiplies the token's own alpha (I compiled it: `color-mix(in oklab, var(--x) NN%, transparent)`), then layers composite source-over onto background, card or popover. `color-mix(in oklch, ...)` hovers are computed as such. My results match independent browser/axe reports within 0.02: shadcn issues [#12518](https://github.com/shadcn-ui/ui/issues/12518) and [#12521](https://github.com/shadcn-ui/ui/issues/12521).

## 0. Bottom line

1. **One ontology works as a source vocabulary, but not as one set of values.** The same token does different jobs per kit, and per *style* inside shadcn. The adapter has to carry constraints and may have to choose a different value. Position G holds, and is stronger than stated.
2. **"Source color always exact" (D) cannot hold for shadcn's `--primary` in both modes.** It is fill and link text at once. Text at 4.5:1 on white needs Y <= 0.183; on shadcn's dark background it needs Y >= about 0.189. No color satisfies both. I tested 68 Tailwind brand colors: 0 pass both modes.
3. **The flipped scale (B) conflicts with Tailwind, Nuxt UI, Chakra, PrimeUI and Mantine.** It matches Radix and Ant Design only.
4. **Three token changes fix every text failure I found in default shadcn, in all 8 styles.** That is a small, provable value claim. Non-text contrast needs more than that.
5. **Tier 1 is Tailwind v4 + shadcn + Spartan.** Spartan is nearly free after shadcn.
6. **Several big kits already derive everything from a seed** (Angular Material, Ant Design, MUI, Flutter). A palette generator adds little there.

## 1. shadcn/ui

### 1.1 What exists now (VERIFIED)
- **Four bases**: Base UI (default since [2026-07-02](https://ui.shadcn.com/docs/changelog)), React Aria, Radix, and UI SDK (`apps/v4/registry/bases.ts`).
- **Eight styles**: vega, nova, maia, lyra, mira, luma, rhea, sera (`apps/v4/registry/styles/style-*.css`). `/create` defaults to **rhea**; the CLI preset list opens with **nova**. Legacy `new-york-v4` is still authored separately.
- Color classes live in the style file, so **style changes the contrast contract; base does not** (base only changes state selectors).
- **31 color tokens** plus `radius`. There is no `destructive-foreground`, success, warning or info. 24 themes: 7 neutral bases and 17 hues that override only primary, secondary, charts and sidebar-primary.
- **Presets** (`packages/registry/src/preset/preset.ts`): a base62 code that bit-packs *enum indexes*. **It cannot carry a custom color.** `preset resolve` falls back to defaults for unknown values.
- `menuColor` (default, inverted, translucent variants) and `menuAccent: bold` rewrite component code and swap `accent` for `primary` at install time.
- **Custom themes** go in through `registry:theme` / `registry:base` JSON with `cssVars: {theme, light, dark}`. `shadcn apply --only theme` applies the theme part of a *preset*.
- shadcn's own agent skill now maps a brand `DESIGN.md` to tokens and measures pairs (`skills/shadcn/design-system.md`, `design-system-page.md`). It reports ratios under 4.5:1; it does not solve them. This is the closest first-party overlap with the product.

### 1.2 References survive, with one trap (VERIFIED by running `shadcn add ./theme.json`)
- `--primary: var(--ds-brand-600)` is written through intact. Nothing in shadcn forces flattening.
- **Trap**: for a value starting with `var(`, the CLI does not recognise a color. It registers `--primary: var(--primary)` in `@theme inline` instead of `--color-primary`. In a CSS file without the standard mapping, **`bg-primary` is then not generated at all** (confirmed by compiling with Tailwind). In an already initialised project it works, with one junk line added. Cause: `isColorValue()` in `packages/registry/src/updaters/update-css-vars.ts`.
- **Rule for the adapter**: always put `"color-primary": "var(--primary)"` etc. in `cssVars.theme`, or ship plain CSS.

### 1.3 Pairs actually used, neutral theme, all 8 styles
Range = across styles. Bold = fail.

| Usage | Classes | Light | Dark |
|---|---|---|---|
| Body, card, popover text | `foreground` / surface | 19.79 | 17.16-18.96 |
| Muted text on page / card | `muted-foreground` | 4.73 | 7.63 / 6.91 |
| Kbd, avatar, badge hover | `muted-foreground` / `muted` | **4.34** | 5.83 |
| Button, badge default | `primary-foreground` / `primary` | 17.16 | 14.22 |
| Button hover | same, on `primary/80` over page | 9.12 | 9.15 |
| Button secondary / hover | hover = 5% foreground in oklch | 16.42 / 14.52 | 14.48 / 12.84 |
| Outline button | `background`, `transparent`, or `input/20-/50` | 18.5-19.8 | 17.5-19.0 |
| Button link | `primary` / page | 17.91 | 15.72 |
| **Destructive button, badge** | `destructive` on own /10 (dark /20) | **3.99** | 5.30; on card 4.63 |
| **Destructive hover** | on own /20 (dark /30) | **3.31** | **4.36**; card **3.83** |
| Destructive menu item, focus | on popover + /10 (dark /20) | **3.99** | 4.63 |
| Alert destructive / description | on card, description at /90 | 4.76 / 4.52 | 6.19 / 5.22 |
| Input placeholder | on `input` at 0 to /50 | **rhea, luma 4.23; maia 4.42**; others 4.53-4.73 | 5.65-7.63 |
| Choice-card description | `muted-foreground` on `primary/5` | **4.28** | 6.29 |
| Menu item focus | `accent-foreground` / `accent` | 16.42 | 14.48 |
| Tabs inactive | `foreground/60` (dark `muted-foreground`) / `muted` | 5.11 | 5.83 |
| Tooltip | `background` / `foreground` | 19.79 | 18.96 |
| Sidebar text, label /70, accent, primary | sidebar tokens | 18.96, 7.48, 16.42, 17.16 | 17.16, 8.82, 14.48, 6.54 |

Non-text at 3:1 (WCAG 1.4.11):

| Usage | Light | Dark |
|---|---|---|
| Input / checkbox border | **1.26** | **1.47** |
| Checkbox fill `input/90`, rhea and luma (no border) | **1.23** | **1.40** |
| Switch unchecked track | **1.23-1.26** | **1.33-1.47** |
| Focus border (`ring`, opaque) | **2.59** | 4.18 |
| Focus halo `ring/50` or `ring/30` | **1.54 / 1.29** | **1.87 / 1.37** |
| Invalid border (`destructive/50` in dark) | 4.76 | **2.44** |

Caveat: whether an input border must reach 3:1 is debated when a label or fill identifies the field. Treat it as an option, not an automatic failure. Focus has no such exemption.

Legacy `new-york-v4` uses **white on solid `destructive`** (light 4.76, dark `/60` 6.48, dark hover `/90` **3.48**).

### 1.4 The colored themes are worse (VERIFIED, 126 base x theme combinations, nova and rhea)
- `primary` as link text in dark: **210 of 252 fail**, worst 1.94. The same 210 fail 3:1 as a checked switch track.
- `sidebar-primary-foreground` / `sidebar-primary`: light 182 of 252 fail, dark 154 of 252; worst 1.85 (yellow, dark).
- Button hover `primary/80`, light: 154 of 252 fail, worst 3.35 (green).
- Destructive button in light fails in every combination.
- Even the dark default button in lime sits at 4.46.

### 1.5 What an adapter has to solve (VERIFIED numerically)
- `--primary`, all four uses (fill, `/80` hover, link text, 3:1 switch): OKLCH L about **<= 0.55-0.58 light, >= 0.63-0.67 dark**. So the dark value must be lighter and normally needs dark text on it. `#6366F1` fails both modes as link text (4.47 / 4.43).
- `--destructive`: L **<= 0.51 light, >= 0.845 dark** for all tint, hover and card pairs. The dark value is a pale pink, not a red. This is a design cost the user should see, not a silent fix.
- **One dark `--destructive` cannot serve both the new styles and `new-york-v4`** including hover: no solution exists. The adapter must know the installed style (`components.json` > `style`).
- `--ring`: light L <= 0.665. The `ring/30` halo can never reach 3:1 in rhea, luma, mira, sera, so the opaque 1px border has to carry focus.
- `--input` is border, fill (`/20`-`/90`) and switch track. In rhea and mira a 3:1 value breaks the default placeholder; it is solvable only by moving `--input` and `--muted-foreground` together.
- **Corrected on 2026-12-29:** the patch below does not fix every text pair. See [shadcn-pairings.md](shadcn-pairings.md).
- **Minimal patch, tested in all 8 styles**: light `muted-foreground 0.52`, `ring 0.55`, `destructive 0.49 0.2 27`; dark `ring 0.708`, `destructive 0.86 0.09 20`. Every text pair above then passes. What remains is input border, switch track and halo.
- **Translucent menus cannot be guaranteed**: `popover/70` over an unknown backdrop drops `muted-foreground` to 2.24 (light over black) and 2.55 (dark over white). Primary text stays at 6.3 or above. The library should warn, not claim to solve.

Upstream may fix some of this: PRs [#12544](https://github.com/shadcn-ui/ui/pull/12544) (destructive) and [#12538](https://github.com/shadcn-ui/ui/pull/12538) (ring) were open when I checked. Constraint profiles therefore need versions.

## 2. Spartan (Angular)

VERIFIED from source; I did not run its generator in an Angular workspace.
- `ng g @spartan-ng/cli:ui-theme` (also via `init`) accepts only an **enum: neutral, stone, zinc, gray, slate**. No custom color and no hue theme. It appends literal `:root` and `:root.dark` blocks, optionally under a class prefix.
- The registry source has 21 themes with hues, but the generator does not expose them. Some are poor (green light default button 2.96; orange dark 2.73).
- Six styles, not eight: **no rhea, no sera**. Style is chosen in `components.json`.
- `@spartan-ng/brain/hlm-tailwind-preset.css` already maps all **31** `--color-*` names. A stylesheet that overrides `--primary` etc. after the import is a complete adapter; no `@theme` work is needed for standard tokens.
- A shadcn-style `/create` page was proposed and closed unmerged ([PR #1548](https://github.com/spartan-ng/spartan/pull/1548), closed 2026-06-24).

**Divergence from shadcn**

| Area | Difference |
|---|---|
| Token names | None: same 31 |
| Alpha recipes (button, badge, alert, input, switch, tabs, tooltip, sidebar) | Same per style |
| Secondary hover | Spartan uses `secondary/80` in 5 of 6 styles; shadcn mixes 5% foreground |
| Dark `sidebar-primary` | Spartan neutral is near-white; shadcn is blue |
| Chart defaults | Spartan keeps categorical colors; the shadcn registry now ships a single-hue ramp |
| Bases | gray and slate vs mauve, olive, mist, taupe |
| Invalid and hover states | Different selectors only |

Failures are the same list as section 1.3 with the same numbers. All 5 generator themes fail the light destructive and `muted-foreground`/`muted` pairs.

## 3. Survey

npm downloads are 2026-11-22 to 2026-12-21 from `api.npmjs.org`; stars from the GitHub API on 2026-12-22. Downloads include CI, `npx` runs and transitive installs (Base UI is pulled in by shadcn), so treat them as order of magnitude.

| Kit (version) | Input it accepts | Dark mode | Derives palette / contrast itself? | Downloads / stars |
|---|---|---|---|---|
| Tailwind (4.3.5) | Any `--color-*`; default palette is 50 lightest to 950 darkest | `dark:` variant, media or class | No / No | 819M / 99k |
| shadcn (4.24.1) | 31 semantic vars | `.dark` | No / No | 78M / 131k |
| Spartan (1.11.3) | Same 31 | `.dark` | No / No | 0.46M (cli) / 3.0k |
| daisyUI (5.8.3) | 20 semantic vars per theme | One theme per mode | Tints and hovers by `color-mix` / No | 6.5M / 43k |
| HeroUI (3.2.9) | About 25 base vars; the rest are `color-mix` | `.dark`, `data-theme` | Hover, soft, borders / No check | 4.8M / 31k |
| Radix Themes (3.3.0) | Named accent, or 12 steps + 12 alpha + contrast | `.dark` | External [custom palette tool](https://www.radix-ui.com/colors/custom) | 7.0M / 8.9k |
| Chakra (3.38.0) | 11 steps + 8 semantic roles per palette + bg/fg/border | `_dark` condition | No / No | 10.2M / 41k |
| Mantine (9.9.1) | 10-step tuple; `virtualColor` for separate light and dark | `data-mantine-color-scheme` | [Generator](https://mantine.dev/colors-generator/); derives variants / opt-in `autoContrast`, luminance threshold 0.3 | 17.8M / 32k |
| MUI (9.6.0) | `main` per color; rest optional | `colorSchemes` + CSS vars | **Yes**, and picks text at **3:1** by default | 64.8M / 100k |
| Ant Design (6.7.4) | Seed tokens | `darkAlgorithm` | **Yes**, full palettes / No check | 23.7M / 101k |
| Angular Material (22.3.4) | Tonal palettes; hex via schematic; per-token overrides | CSS `light-dark()` | **Yes**, HCT + optional high contrast | 14.3M / 25k |
| PrimeUI (themes 3.1.1; PrimeNG 22, PrimeVue 5) | 11-step primary and surface + semantic tokens | CSS `light-dark()` | Has a palette helper (DOCUMENTED) / No | 3.9M NG, 4.8M Vue / 12k, 14k |
| Nuxt UI (4.13.3) | Palette names, all 11 steps required | `.dark` | No / No | 4.8M / 7.2k |
| Park UI (0.43.1) | Panda preset: accent + gray scales | Panda conditions | No | 0.15M / 2.4k |
| Base UI, Ark | **Unstyled: nothing to theme** | n/a | n/a | 142M, 6.6M |
| NativeWind (4.2.7; v5 rc) | Tailwind theme and vars | `dark:` | No | 11.7M / 8.1k |
| Tamagui (3.3.3) | `createPaletteThemes({surface, brand})`, 11-step ramps | "dark reads each ramp in reverse" (source comment) | Roles derived from ramps | 1.4M / 14k |
| Flutter | `ColorScheme.fromSeed(seedColor, contrastLevel)` | `Brightness` | **Yes**, fully | n/a |
| Compose M3 | `lightColorScheme()` / `darkColorScheme()`, 48 colors | Separate schemes | Dynamic color on Android; otherwise supply all | n/a |
| SwiftUI | Asset catalog colors, tint | Per-asset light and dark | No | n/a |

Sources beyond the packages: [Flutter](https://github.com/flutter/flutter/blob/master/packages/flutter/lib/src/material/color_scheme.dart), [Compose](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ColorScheme.kt), [SwiftUI Color](https://developer.apple.com/documentation/swiftui/color), [MUI palette](https://mui.com/material-ui/customization/palette/), [Base UI styling](https://base-ui.com/react/handbook/styling), [Nuxt UI](https://ui.nuxt.com/docs/getting-started/theme/design-system). Native platforms and NativeWind got a quick look only.

### Contrast in the others (VERIFIED, my computation on their formulas)
- **Angular Material, seed `#6366F1`**: all text pairs I checked pass, 6.1 or higher. **It does not keep the seed**: primary becomes `#494bd6` light, `#c0c1ff` dark.
- **MUI, `#6366F1`**: button 4.47, and dark text-button hover 3.91. `contrastThreshold: 4.5` switches the button label to black. `nativeColor: true` accepts `main: 'var(--x)'` and derives in CSS; the default mode throws on `var()`.
- **Ant Design, `#6366F1`**: button 4.47, hover 2.60 light. Dark mode **changes the source** to `#575ad0`.
- **Mantine generator, `#6366F1`**: the source lands at index 3, but buttons use index 6 (`#1d22eb`), so the visible brand changes unless `primaryShade` is set. Default blue button 3.56; dimmed text 3.32 / 4.04.
- **Chakra**: default solid green 3.30, teal 3.74, cyan 3.68; blue 5.17 but `/90` hover 4.34. Subtle pairs all pass.
- **daisyUI**: 40 of 280 solid pairs fail across 35 built-in themes. For the 8% tint pairs (soft badge; similar for soft buttons) 168 of 280 fail.
- **HeroUI**: accent button 3.59, hover 3.08, danger 3.48 light.
- **Nuxt UI**: default green button 2.22 light, 10.05 dark. **PrimeUI Aura**: emerald button 2.54 light, 9.22 dark.
- **Radix Themes**: step 9 solid is below 4.5 for 15 of 25 hues.

So contrast resolution has clear value in Tailwind-family kits, Chakra, Nuxt and PrimeUI. It is redundant for M3 systems.

## 4. Testing the proposed ontology

The brief does not list members of `surface.*`, `content.*`, `border.*`. I assumed canvas, raised, overlay, sunken, inverse / default, muted, subtle, inverse / default, strong. Counts depend on that and on my judgement (`work/map.mjs`).

| Kit | Tokens | Direct | Derived or approximate | One token, two roles | No source |
|---|---|---|---|---|---|
| shadcn | 31 | 16 | 7 | 3 | 5: chart-1..5 |
| Chakra v3 | 27 groups | 20 | 5 | 1 | 1: `border.inverted` |
| MUI | 21 groups | 10 | 5 | 1 | 5: action hover, selected, focus, disabledBackground, opacities |
| Mantine | 26 groups | 19 | 6 | 1 | 0 |
| daisyUI | 20 | 11 | 1 | 8 | 0 |
| Angular Material | 51 | 24 | 6 | 4 | 17: all `*-fixed*`, `inverse-primary`, `scrim`, `shadow`, 2 internal neutrals |

**Lossy or missing**
- **Fill vs text merged.** `solid` and `text` are separate roles, but shadcn `primary`, MUI `main`, all 8 daisyUI colors and M3 `primary` are one token. The adapter must intersect both constraint sets. This is the main reason a name map is not enough.
- **shadcn `destructive`** means "text on its own tint" in 8 styles and "fill under white" in one.
- **shadcn `secondary`, `accent`, `muted` are neutrals**, not the brand's secondary and accent. Mapping `brand.secondary` to `--secondary` by name makes every secondary button and menu hover a brand fill. Needs an explicit opt-in.
- **shadcn `input`** has no equivalent: it is control border, control fill base and switch track.
- **Alpha hovers** (`primary/80`, `solid/90`, Nuxt `/75`) ignore `solidHover` completely.
- **Charts, sidebar, scrim, state layers** have no source role.
- shadcn has no slot for success, warning or info. An adapter can only *add* `--color-success` utilities; no component uses them.

**Role consumption across the six kits**

| Role | Consumed by |
|---|---|
| `solidActive` | **None of the six** (Ant Design `colorPrimaryActive` and PrimeUI `primary.activeColor` do) |
| `solidHover` | MUI, Mantine |
| `subtleActive`, `focusRing` (per family) | Chakra only |
| family `border` | Chakra, Mantine |
| `focus.ring` (global) | shadcn |
| `surface.inverse`, `content.inverse` | Chakra, Angular Material |
| `solid`, `onSolid`, `text`, `content.default`, `border.default`, `surface.canvas` | All six |

`onSubtle` and `text` can be one value in every kit tested (Chakra already does that with `fg`) if it is solved for the harder of tint-hover and page. That costs some colour freedom.

### 4.1 The flipped scale (position B)
Tailwind defines 50 as lightest and 950 as darkest ([docs](https://tailwindcss.com/docs/colors)). Under the flip, in dark mode (indigo and slate, VERIFIED by computation):

| Existing code | Normal | Flipped |
|---|---|---|
| `dark:bg-primary-900 text-white` | 11.47 | **1.23** |
| `dark:bg-primary-600 text-white` | 6.44 | **3.12** |
| `dark:text-primary-400` on page | 6.38 | **3.09** |
| `dark:bg-primary-950 dark:text-primary-300` | 7.98, dark tint | 7.22, but a **near-white block** on a dark page |
| `dark:border-primary-800` | subtle, 1.97 | glaring, 13.33 |
| `bg-primary-50 text-primary-700`, no `dark:` | stays light | adapts by itself, 7.98 |

| Kit | Effect of feeding it flipped steps |
|---|---|
| Nuxt UI | **Breaks**: dark page uses `neutral-900`, so it turns white; white headings 1.10 |
| PrimeUI | **Breaks** the same way (`surface.900`) |
| Chakra | **Breaks**: semantic tokens already swap steps in `_dark`; ghost/outline text 2.60. Fixable by overriding every semantic token |
| Mantine | **Breaks**: white on filled 1.49. Dark must be un-flipped via `virtualColor` |
| Tamagui | It reverses the ramp itself, so a flip would double-invert (INFERRED from source) |
| shadcn, Spartan, daisyUI, HeroUI | No conflict: they read no scale. User and block code still does |
| MUI, Angular Material | No conflict: seed or absolute tones |
| Radix Themes, Ant Design | **Match**: step 1 is nearest the background in both modes |

**Verdict.** The double-inversion is real, and the contrast check may not catch it: a near-white block on a dark page passes 4.5:1. The benefit (utilities adapt without `dark:`) is also real. Do not ship it under Tailwind-style `50-950` names. Options:
1. **Recommended**: keep `50-950` conventional and mode-independent. Put adaptation in semantic tokens, which is where every kit above expects it.
2. If the owner wants the "how much is mixed in" scale, name it differently (1-12 or `mix-*`) and never emit it as `--color-primary-900`.

## 5. Adapter ranking (INFERRED)

| Rank | Adapter | Value | Effort | Why |
|---|---|---|---|---|
| 1 | **Tailwind v4 theme** | Very high | Low | Substrate for the next five. Depends on settling the scale direction |
| 1 | **shadcn** | Very high | Medium | No derivation, documented failures, refs survive. Needs profiles: 8 styles + legacy, `menuColor`, `menuAccent` |
| 1 | **Spartan** | Niche | Very low | Same tokens; 6 of the same profiles + one hover difference. Good differentiator, not a growth driver |
| 2 | Nuxt UI | Medium | Low | 11 steps; default light contrast is poor. Remap `--ui-primary` to a step that passes |
| 2 | daisyUI | Medium | Low | 20 vars, but fill/text merge on 8 colors |
| 2 | HeroUI v3 | Medium | Low | Few vars; model its `color-mix` chain |
| 2 | Chakra v3 | Medium | Medium | Closest match to the ontology; JS output |
| 2 | PrimeUI | Medium | Medium | Covers Angular and Vue; tokens keep references |
| 3 | Mantine | Medium | Medium-high | 10 steps, global `primaryShade`, `virtualColor` |
| 3 | MUI | High reach | Medium-high | Already derives; value is AA checks and exact hover |
| 3 | Angular Material | High reach | Medium | Already accessible; only for brand-exact overrides |
| Skip | Ant Design, Flutter, Compose | - | High | Derive or need full M3 roles |
| Skip | Radix Themes, Park UI | - | Medium | Own palette tools or small audience |
| Skip | Base UI, Ark | - | - | Nothing to adapt |
| Later | NativeWind, Tamagui, SwiftUI | - | ? | I did not verify `oklch` / `color-mix` support on React Native |

## 6. Minimal ontology for tier 1

    surface:  canvas, raised, overlay, sunken
    content:  default, muted
    border:   default, control      // control = shadcn --input
    focus:    ring
    neutral:  tint, tintHover, onTint          // -> secondary, accent, sidebar-accent
    <family>: solid, onSolid, text, tint, onTint   // primary, danger; same shape for every extra color

- **19 values for tier 1** (9 global + 3 neutral + 5 primary + `danger.text` and `danger.tint`).
- **Defer**: `solidActive`, `subtleActive`, per-family `focusRing`, per-family `border`, inverse pair. Add `solidHover` with the first kit that reads it (MUI, Mantine) or for users' own components. `subtleHover` is needed for Chakra and Mantine.
- **Adapter-local, not core**: `sidebar-*`, `chart-*`, `scrim`. Default them by derivation and let users override.
- **Add what the ontology lacks**: a constraint list per adapter profile, for example:

      { fg: 'destructive', on: [{ token: 'destructive', alpha: .1 }, { token: 'card' }], min: 4.5, mode: 'light', state: 'rest' }

  Keyed by kit + style + version. Only this catches the failures in section 1; pairing `x` with `x-foreground` catches none of the destructive ones.
- **Keep the brand color exact as a separate token** (`brand.primary`) and let `solid` / `text` move when a kit merges them. Report the shift.

## 7. Against the brief's positions

| Position | Finding |
|---|---|
| A infrastructure, colors first | Not tested here |
| B flipped scale | **Wrong for Tailwind-named steps.** See 4.1 |
| C own ontology | Workable but too large for tier 1; missing `border.control`, neutral family, charts |
| D exact source, semantics adapt | Holds for primitives. **Fails if it means the brand color is the kit's `primary` in both modes** |
| F fail on unmet constraints | Needs levels. As a hard fail, stock shadcn never passes; translucent menus and halos cannot be solved with tokens |
| G adapters carry real usage | **Confirmed**, and must be per style and version |
| H plain CSS out | Fits shadcn, Spartan, daisyUI, HeroUI, Nuxt UI. Chakra, Mantine, PrimeUI and default-mode MUI want JS or TS objects |
| "Nobody advertises Spartan support" | Not checked here |

## 8. Not checked
- No kit was rendered in a browser by me; shadcn numbers are cross-checked only through the two public issues.
- Spartan's generator was read, not run. Its website was not explored.
- Shadows, gradients, images, selection, disabled states (exempt) and P3 gamut are excluded. Chart colors were not tested.
- For kits other than shadcn and Spartan I tested main variants, not every component. Park UI and Tamagui contrast was not computed.
- WCAG 2.x only, no APCA. Some of these kits may target other metrics.
