# Rendered color pairings: shadcn/ui and Spartan

Sources: shadcn clone `00d00f6` (2026-12-29; kits.md used `b37b8de`), Spartan clone `bbdfe3c`.
The required pairings ship in `packages/themeform/src/domain/kits/shadcn-pairings.ts`. Six recipes that mix colors in OKLCH are not in the checker. An independent review on 2026-12-29 found that several failures called unfixable below can be fixed by a stronger variable, at a cost elsewhere. The checker therefore measures whether fading causes a failure, and does not claim that nothing can fix it. File names below refer to the working files of this study, which are not in the repository.

## Counts
211 pairs: 104 required text, 54 required shape, 53 incidental or debatable (17 text, 36 shape). All 31 tokens appear.
shadcn uses 211, Spartan 174. Spartan has no recipe that shadcn lacks, but some sit in different components or styles.

| Kit / style | Pairs | Required | Stock neutral fails: text / shape |
|---|---|---|---|
| shadcn nova | 118 | 91 | 13 / 15 |
| shadcn vega, lyra | 111 | 84 | 9 / 15 |
| shadcn maia | 123 | 91 | 12 / 14 |
| shadcn mira | 123 | 93 | 11 / 15 |
| shadcn luma, rhea | 117 | 90 | 15 / 12 |
| shadcn sera | 108 | 82 | 10 / 13 |
| shadcn new-york-v4 | 115 | 90 | 9 / 16 |
| Spartan nova | 115 | 88 | 13 / 15 |
| Spartan vega / lyra | 109 / 108 | 82 / 81 | 9 / 15 |
| Spartan maia / mira | 119 | 87 / 89 | 11 / 14, 10 / 15 |
| Spartan luma | 114 | 88 | 14 / 14 |

Distinct failing required pairs: shadcn 29 text + 22 shape, Spartan 21 text + 19 shape.

## Format additions beyond the brief
- `foregroundUnder`: layers painted under a translucent border but not part of its backdrop (the field's own fill).
- `groupOpacity`: whole-element opacity (disabled). `mix`: a `color-mix(in oklch)` or relative `oklch(from ...)` layer.
- `alsoUsedBy` entries may end in `[light]` / `[dark]`. `incidentalUses` lists the exempt uses of a required recipe. `notes`.
- `white` is a literal, not a token: legacy destructive button and badge, slider thumb.
- `input`, `border` and `sidebar-border` keep their surfaces even at alpha 1, because the stock dark values are translucent.
- Id suffixes only disambiguate recipes. Match on recipe and `styles`, not on the id.

## Tokens with conflicting jobs (feasible OKLCH L computed with other tokens at stock values)
1. **destructive, dark, new styles vs new-york-v4.** New: text on its own /20 and /30 tint, needs L >= 0.81 (>= 0.92 at chroma 0.2). Legacy buttons: white on `destructive/60` and `/90`, needs L <= 0.60-0.63. No overlap. Legacy also conflicts with itself: its menu item and error text need a light value. In light mode one value works (L <= about 0.49).
2. **input.** Checkbox border, switch track and thumb-on-track need 3:1: L <= 0.625 light, >= 0.57 dark. The same token is the fill under placeholders (`/20` to `/50`), needing L >= 0.98 light, <= 0.465 dark at the stock `muted-foreground`. Solvable only by moving both tokens.
3. **primary.** Button fill (and `/80`, `/90` hover) under `primary-foreground`, link text, and checkbox/switch/slider/progress state against the surface. Neutral hue: L <= 0.565 light, >= 0.60 dark, so a single brand value cannot serve both modes.
4. **muted-foreground.** Text on page, on `muted`, on `input/20-/50`, on `primary/5-/10` and on `foreground/5` over muted. Needs L <= 0.515 light, >= 0.68 dark. With the `/70` trace text: <= 0.355 and >= 0.75.
5. **ring.** Opaque 1px border (L <= 0.645 light, >= 0.54 dark) and halo. `/50` needs L <= 0.275 light, >= 0.78 dark. `/30` (mira, luma, rhea, sera) can never reach 3:1.
6. **muted / accent.** Text background (must stay close to the page) and the only sign of pressed, highlighted or in-range state. About 1.1:1 in every stock theme, so marked incidental/debatable.
7. **foreground at 50%.** Default placeholder in the command input and shadcn combobox chips. Black at 50% on white is 3.95, so **no light theme can pass**; it is a component problem, not a token problem.

## Findings not in kits.md
- That 50% placeholder: 3.63-3.69 in light, all new styles.
- Nova dialog and card footers add `muted/50` under buttons: destructive 3.83 rest, 3.19 hover (light); 4.28 / 3.56 (dark).
- Outline button, dark, in nova, vega, lyra and new-york-v4: `dark:border-input` outranks `focus-visible:border-ring`, so the border does not change on focus. Only the `ring/50` halo is left (1.87).
- Destructive button focus: `destructive/40` border and `/20` halo, 2.12 and 1.44 in light; it never shows the opaque ring.
- Sera link badge hover `destructive/70` 3.62; attachment error `destructive/80` 4.11 / 4.37; trace description `muted-foreground/70` 2.71 / 4.00.
- **The "minimal patch" in kits.md 1.5 does not fix every text pair.** Still failing: 50% placeholder and Spartan outside days, trace description, sera destructive badge hover (4.40), questionnaire choice description on `primary/10` (4.48).

## How Spartan differs
- Secondary button hover is `secondary/80` except in vega (shadcn mixes 5% foreground in oklch).
- **Radio is not styled per style**: markup hard-codes `border-input` and a `primary` dot on the page. shadcn (except sera and new-york-v4) fills the control and uses a `primary-foreground` dot.
- Combobox chips placeholder is `muted-foreground`; calendar outside days are `opacity-50` (3.69 light), not `muted-foreground`.
- mira select halo is `ring/50`; no hover tint on choice cards; drawers sit on `background`, not `popover`.
- Context menu and menubar reuse the dropdown classes, and no translucent menus. Two styles fewer (no rhea, sera).
- Theme: generator dark `sidebar-primary` is near-white; its unused registry theme has a slightly different light `destructive` (0.58 0.22 27).

## Surface assumptions (inferred)
- Controls, text and badges: background, card, popover. Menus and dialogs: popover (legacy dialogs, sheets, drawers: background). Sidebar parts: sidebar. Charts, bubbles and accordions: background, card.
- Merged pairs hold the union of styles and surfaces of their uses. Per-use detail is in `work/occurrences.json`.
- Not modelled: controls on muted rows, tinted cards (except choice cards and nova footers), or sidebars.

## Verified and inferred
- **Verified from source:** every recipe comes from the style CSS or component markup. The winner between competing classes uses tailwind-merge semantics, selector specificity and Tailwind 4.3.2's own class order. The Base UI, Radix, React Aria and UI SDK bases use the same color utilities apart from state selectors.
- **Verified numerically:** unrounded results are 3.99, 3.31, 4.36, 4.34, equal to the known values. On final 8-bit colors: 3.98, 3.31, 4.35, 4.35. Rounding flips one result: sidebar input placeholder in mira, 4.50 vs 4.49.
- **Inferred:** surfaces, required vs incidental, and text color inherited by elements with no color class.
- **Not done:** nothing was rendered in a browser.

## Not covered
- Hover card/popover edges (`foreground/5-/10`), overlays, shadows, avatar rings, menu separators at `/50`, button-group dividers, code syntax colors, chart combinations, `menuAccent: bold` (same recipe as the primary button).
- App-level classes: blocks and examples, except `sidebar-primary`, which only blocks use.
- Contrast between a border and its own fill, or between focused and unfocused states.
- Translucent menus are listed on background and card only; the real backdrop is arbitrary.
