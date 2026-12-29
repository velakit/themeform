# Output format: a shadcn-compatible theme as CSS variables only
Date: 2026-12-29. Source read: shadcn-ui/ui at `00d00f6` (2026-12-29). Tested with shadcn CLI 4.24.1, Tailwind CLI 4.3.5, Tailwind 3.x.
Labels: **V** verified (ran it or read the source), **D** documented by a third party, **I** inferred.
Builds on `docs/research/kits.md` and `demand.md`; their findings are not repeated.

Base link for source paths below: [shadcn-ui/ui@00d00f6](https://github.com/shadcn-ui/ui/tree/00d00f6a6c64c5854dcfa5be1351d9f00c57383c)

## Recommendations
1. Emit one plain CSS file for Tailwind v4: unlayered `:root` and `.dark`, plus a full `@theme inline` color map. No components, no `@import "tailwindcss"`, no base layer, no radius.
2. Load it after the user's globals, inside the same Tailwind build. Document a small entry file.
3. Put every token in both `:root` and `.dark`, even when the value is the same.
4. Map brand primary to `--primary`. Map `--secondary`, `--accent`, `--muted` and their sidebar versions to neutrals.
5. `--sidebar-primary` = the primary pair. Charts = a five-step ramp of the brand hue.
6. Extras: `--success`, `--warning`, `--info`, each with `-foreground`. For readable brand text use `--primary-text`.
7. Skip Tailwind v3 for now. Say so in the docs.
8. Tell users not to run `shadcn apply` for colors, and to put overrides after the theme import.

## 1. What a project expects
### Tailwind v4 (D: [theming docs](https://ui.shadcn.com/docs/theming), source `apps/v4/content/docs/(root)/theming.mdx`)
| Part | Content | Who should own it |
|---|---|---|
| Imports | `tailwindcss`, `shadcn/tailwind.css` (keyframes, `data-*` variants) | User |
| Dark variant | `@custom-variant dark (&:is(.dark *));` | User. The CLI adds it if missing (V) |
| Map | `@theme inline { --color-X: var(--X) }` for 31 colors | Both; a repeat is harmless (V) |
| Radius | `--radius` in `:root`; `--radius-sm..4xl` = 0.6, 0.8, 1, 1.4, 1.8, 2.2, 2.6 times it | User or style |
| Values | `:root` and `.dark`, **outside** any layer, complete colors | Theme |
| Base layer | `* { border-border outline-ring/50 }`, `body { bg-background text-foreground }` | User |

- `.dark *` excludes the element that carries `.dark`. Variables on `html.dark` still work, because the values come from the `.dark` rule, not the variant. (V, compiled selector)
- `destructive-foreground` is not in the current list, though 175,616 public CSS files still map it (section 4 method). In discussion [9123](https://github.com/shadcn-ui/ui/discussions/9123) users report that current components do not use it. Emitting it is a cheap compatibility gain. (I)
- `inline` is required for variables that reference others; without it, `var()` resolves where it is defined, not where it is used (D: [Tailwind theme docs](https://tailwindcss.com/docs/theme)).
- Tailwind recommends sharing a theme as an imported CSS file, including from npm (D: same page). shadcn's agent skill says the opposite for extra colors: "Never create a new CSS file for this" (V: `skills/shadcn/customization.md`). Coding agents may therefore inline or duplicate our file. (I)

### Tailwind v3
- Values are bare HSL channels (`222 47% 11%`) inside `@layer base`. The config wraps them: `hsl(var(--primary))`. A hex value gives `hsl(#123456)`, which is invalid. (V: compiled v3; `updateCssVarsPlugin` in `packages/registry/src/updaters/update-css-vars.ts`)
- With `var(--x)` in a v3 config, `bg-x/50` **emits no rule** (V). So hex cannot support opacity classes in v3, and shadcn uses them widely.

**Usage.** npm, last 7 days: [tailwindcss](https://api.npmjs.org/versions/tailwindcss/last-week) v4 155.5M (77.5%), v3 44.8M (22.3%).
These include CI and transitive installs. No source splits shadcn projects by Tailwind version. About 300,000 public Tailwind config files contain `hsl(var(--primary))` (GitHub code search), so v3 projects are common, but that is a stock of old files.

**Verdict:** not worth it at launch. v3 is about a fifth of Tailwind downloads and needs its own value format. I expect that share to fall (I; I have one week of data, not a trend). tweakcn's v3 issues show the cost: [81](https://github.com/jnsahaj/tweakcn/issues/81) (oklch broken in v3), [175](https://github.com/jnsahaj/tweakcn/issues/175) (config missing); each had 0 to 1 reactions. Revisit if users ask.

### Import order (V unless marked: compiled each case)
| Setup | Result |
|---|---|
| `@import "theme.css"` at the top of globals.css, stock variables still below | **Theme loses.** Same specificity, stock is later |
| Same, stock variables deleted | Works, but the CLI can later write over it (section 5) |
| Entry file: `@import "./globals.css"; @import "theme.css";` | **Theme wins**; extra utilities are generated |
| `@import` as the last line of globals.css | Works in the Tailwind CLI, which inlines it in place. Not valid standard CSS (imports must come first), so do not document it |
| Separate JS import after globals | Values win if the bundler keeps the order (I). `@theme` is processed alone, so `bg-success` is **not generated** |
| Theme values inside `@layer base` | Loses to unlayered `:root`, whatever the order (cascade rule) |

Other breakages:
- **Light value leaks into dark mode.** `:root` and `.dark` have equal specificity and both match `html.dark`. A later theme `:root` beats the user's earlier `.dark`. If a token is only in our `:root`, dark mode gets the light value. (Cascade rule; not run in a browser)
- **Missing map.** A theme with only `--primary`, and no map in the project, produces no `bg-primary` at all (V).
- **Full map repairs migrated projects.** A project upgraded from v3 may still have `--color-primary: hsl(var(--primary))`, in `@theme` or through `@config`. Our later `@theme inline` map replaced both and compiled to `var(--primary)` (V). Without it, hex values break there.
- Code that wraps variables itself, such as an old chart config with `hsl(var(--chart-1))`, still breaks. shadcn tells users to remove the wrapper (D: [v4 guide](https://ui.shadcn.com/docs/tailwind-v4)).
- A Tailwind prefix is no problem: `tw:bg-primary` compiled to `var(--primary)` (V).
- `cssVariables: false` projects use fixed palette classes. No variable theme can reach them (D: theming docs).
- `var()` values in plain CSS are safe. The CLI trap in kits.md 1.2 only affects registry JSON.
- `menuAccent: bold` sets `--accent` to `--primary` (V: `apps/v4/registry/config.ts`). A theme with a neutral `--accent` loaded later undoes part of that choice (I). Document the two-line override.

### Proposed file
```css
:root { --primary: var(--tf-...); /* all 31 + extras */ }
.dark { --primary: var(--tf-...); /* the same list */ }
@theme inline { --color-primary: var(--primary); /* the same list */ }
```

Repeat the aliases in `.dark` even if the namespaced tokens switch by themselves: that is what beats the user's stock `.dark` values.

## 2. What other generators output
| Tool | Output | Source |
|---|---|---|
| shadcn `/create` (the old `/themes` URL now redirects there, V) | CLI command or preset code; "Copy Theme" gives `:root` + `.dark` only, **no `@theme`** | V: [project-form.tsx](https://github.com/shadcn-ui/ui/blob/main/apps/v4/app/%28app%29/%28create%29/components/project-form.tsx) |
| tweakcn (10.7k stars) | Paste block with `@theme inline`, v3 tab + config, registry JSON via `shadcn add <url>` | V: [repo](https://github.com/jnsahaj/tweakcn) |
| shadcn-studio (2.0k) | Paste block: `:root`, `.dark` | V: [source](https://github.com/shadcnstudio/shadcn-studio/blob/main/src/utils/theme-style-generator.ts) |
| shadcn-themer (325) | Paste block with `@theme inline` | V: [source](https://github.com/miketromba/shadcn-themer/blob/main/src/lib/generateThemeCSS.ts) |
| `@ubie/vitals-shadcn-theme` (8.4k downloads/month) | **npm CSS import**: `var()` aliases to its own tokens, `:root`, `.dark`, `@theme inline`; colors only, radius left to the user | V: [npm](https://www.npmjs.com/package/@ubie/vitals-shadcn-theme) |

The last one is the closest precedent for a semantics layer. It is imported at the top, with stock variables absent. It maps `secondary`, `muted` and `accent` to one neutral surface.

**Formats users ask for** (few and low-vote): Tailwind v4 output ([7017](https://github.com/shadcn-ui/ui/issues/7017), 7 reactions), sidebar colors ([5520](https://github.com/shadcn-ui/ui/issues/5520), 6), design-token JSON ([tweakcn 142](https://github.com/jnsahaj/tweakcn/issues/142), 2), v3 config ([175](https://github.com/jnsahaj/tweakcn/issues/175)), same content in paste and CLI output ([70](https://github.com/jnsahaj/tweakcn/issues/70), 1). I found nobody asking for an npm CSS theme.

**Secondary and accent**
- All 17 stock hue themes use one near-gray `--secondary` and never set `--accent` (V: `apps/v4/registry/themes.ts`).
- shadcn's brand mapping says `--accent` = "ghost hover wash, active tab, menu highlight" (V: `skills/shadcn/design-system.md`).
- tweakcn presets vary: 14 of 42 have a clearly colored light `secondary`, 16 of 42 a colored `accent` (V: OKLCH chroma >= 0.06, my threshold).
- Confusion exists but gets few votes: "Muted, Secondary, and Accent all have the same CSS value?" ([691](https://github.com/shadcn-ui/ui/issues/691)); "I thought primary and accent were synonymous" ([5800](https://github.com/shadcn-ui/ui/discussions/5800)).

**Primary as link text.** kits.md already proves the conflict. New detail: all 17 stock hue themes make dark `--primary` *darker* than light (15 go from Tailwind step 700 to 800). They favor the button fill over link text (V for values, I for intent). I found no popular issue about it.

## 3. Sidebar, charts, ring
What the 17 hue themes override (V): `primary`, `secondary`, `chart-1..5`, `sidebar-primary`, and their foregrounds. Rose also sets dark `sidebar`. None sets `ring`, `accent`, `sidebar-accent` or `sidebar-ring`.

| Token | Stock hue themes | tweakcn, 42 presets (light) | Suggested default |
|---|---|---|---|
| `sidebar-primary` | Same hue, step 600 light / 500 dark; differs from `primary` in light mode | = `primary` in 36 | `primary` pair |
| `sidebar-accent` | From the neutral base | = `accent` in 31 | `accent` pair |
| `sidebar-ring` | Neutral | = `primary` in 31 | `ring` |
| `ring` | Neutral | = `primary` in 33 | Whatever passes at `/50` opacity (kits.md) |
| `chart-1..5` | One hue, steps 300, 500, 600, 700, 800, **same in both modes** | `chart-1` = `primary` in 30 | Five-step brand ramp |

- All 7 neutral bases ship a blue dark `sidebar-primary` (`oklch(0.488 0.243 264.376)`). Skipping this token leaves an off-brand blue, which is what [5520](https://github.com/shadcn-ui/ui/issues/5520) complains about.
- A one-hue ramp follows current stock, but it is weak for unrelated categories. Do not claim it is a categorical palette. Do not use status colors for charts: they carry meaning. (I)

## 4. Extra tokens
- Documented pattern: `--warning` + `--warning-foreground`, then `--color-warning` in `@theme inline` ([docs](https://ui.shadcn.com/docs/theming#adding-new-tokens)). tweakcn has no status tokens (V). Core request: [8986](https://github.com/shadcn-ui/ui/discussions/8986).
- Public CSS files with the exact line `--color-X: var(--X)` (GitHub code search, approximate, counts files and copies, 2026-12-29):

| X | Files | X | Files |
|---|---|---|---|
| primary (baseline) | 433,152 | brand | 14,432 |
| success | 59,008 | text-primary | 6,608 |
| warning | 46,592 | link | 3,952 |
| info | 26,464 | primary-text | 1,124 |
| success-foreground | 21,088 | brand-text | 830 |
| | | success-muted | 742 |

- shadcn's public directory lists 740 registries. 649 returned a readable index; 188 of those declare `cssVars`. Registries using each name (V, counted once each): warning 63, success 62, info 35, warning-foreground 34, success-foreground 32, info-foreground 19, brand 19, danger 14, success-soft 8, success-text 5, success-subtle 5, destructive-text 3. Lower bound: indexes may omit variables.
- **Names:** `success`, `warning` and `info` are settled. `-foreground` means text *on* the fill, so it cannot also mean readable text on the page.
- **Readable brand text has no standard name.** `--primary-text` fits the `-text` suffix seen in registries. `--text-primary` is more common, but it often means the main body text color in other systems (I). No stock component reads any of these, so it helps only the user's own markup; it does not fix the link button.

## 5. What the CLI does afterwards
Source (V): `packages/registry/src/updaters/update-css-vars.ts`, `packages/registry/src/add-components.ts`, `packages/shadcn/src/commands/apply.ts`.
- The CLI reads and writes **only** the file in `components.json` > `tailwind.css`. It does not follow imports.
- `add` of a component keeps variables already in that file and appends missing ones. Items of type theme, style, font or base overwrite.
- `apply` writes every theme variable, overwriting those present. `--only theme` limits it to theme parts.

I ran these with variables only in an imported `theme.css`:

| Command | Written to globals.css | Effect if theme is imported at the top |
|---|---|---|
| `add sidebar`, style `base-nova` | Nothing | Theme intact |
| `add sidebar`, style `new-york` (v4 project) | 8 stock sidebar colors per mode | **Stock sidebar colors win** |
| `add` a third-party component carrying `primary` | A new `:root { --primary }` | **Its brand color wins** |
| `apply nova --only theme` | Full stock `:root` and `.dark` | **All 31 stock colors win**; theme.css is untouched |

- If the theme loads **after** globals.css, all of these writes lose and the theme survives (follows from order, V by the compile test).
- With the brand color typed directly in globals.css, `apply --only theme` replaced it (V). An external file loaded last is therefore safer than pasting.
- Cost: `apply` then seems to do nothing to colors. Say in the docs that the theme file owns colors.
- User overrides belong in a file loaded after the theme. Raising specificity (`:root:root`) would fix order problems, but it silently defeats user edits. Not recommended. (I)

## Not verified
- Only the Tailwind CLI was compiled. Vite, PostCSS and Next.js pipelines, and the order of separate JS imports, were not run.
- No browser check of the light-to-dark leak. It follows from cascade rules.
- Share of shadcn projects on Tailwind v3: no data found, and no 2026 survey splits v3 from v4.
- Output of ui.jln.dev, themecn and "UI colors" palette tools; Spartan only by reading its preset, which has the same `--color-*` map.
- Reddit and Discord were not searched. Weak demand signals may reflect that.
