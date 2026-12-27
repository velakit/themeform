# Color science and generation algorithm

2026-12-22. Labels: VERIFIED = ran it or read the source; DOCUMENTED = a spec or doc says so; INFERRED = my conclusion.
Prototype code: `lab/` (`lib.mjs` algorithms, `measure.mjs`, `resolver.mjs`, `libs.mjs`, `alphacheck.mjs`, `page.mjs`). Visual: `comparison.html`.

## 1. Recommendation

**Keep the owner's mixing path, but solve the position on the path from a contrast target instead of a fixed percentage.**

1. Path: background -> brand -> ink, mixed in OKLab. With a neutral background this is a constant-hue OKLCH ramp.
2. Each step has a target WCAG ratio against the page. Binary-search the path until the **rounded 8-bit hex** meets it.
3. Derive targets from the theme's real surfaces, not constants: strong border = 3 x worst surface ratio, text = 4.5 x worst surface or subtle ratio, plus margin.
4. Keep the exact brand outside the scale as `source`, and use it for `solid`. Do not force it into step 500.
5. A resolver then picks foregrounds and state directions, and re-checks every final hex pair.

"How much color was mixed in" remains true as a direction (monotone), but the number no longer means a percentage.

Weaknesses of this choice:
- Steps are uneven in perceived difference (coefficient of variation 0.59, versus 0.31 OKLCH and 0.24 HCT). There is a deliberate jump from 400 (1.9:1) to 500 (4.0:1). It is a UI scale, not a good data-visualization ramp.
- The brand has no fixed step number. #2563EB is nearest 600 in light and 500 in dark; #FACC15 is 300 and 900.
- Changing the page background changes the palette.
- Yellow needs a special case (section 6). It is a design choice, not something the math provides.
- Contrast-calibrated steps with a chroma curve (C) score identically on contrast. The mix path was preferred because it keeps bright tints and the owner's model; that preference is visual, not measured.
- No user study or color-vision-deficiency simulation was done.

## 2. Algorithm comparison (VERIFIED)

White page / #F5F5F5 muted; dark #0A0A0A page, #171717 card, #262626 muted. First block: nine brands x two modes.

| | Evenness CV (lower = more even) | Non-monotone step pairs | Max hue drift | Mean chroma / brand | Steps losing >5% chroma to gamut | Nearest step to brand, mean dE-OK |
|---|---|---|---|---|---|---|
| A OKLCH curve | 0.31 | 0 | 1.2 deg | 0.53 | 47 of 198 | 0.047 |
| B HCT tones | 0.24 | 0 | 13.7 deg * | 0.63 | 98 of 198 | 0.032 |
| C contrast-calibrated | 0.58 | 0 | 1.9 deg | 0.51 | 54 of 198 | 0.039 |
| D fixed mix, OKLab | 0.73 | 10 | 1.4 deg | 0.46 | 13 of 198 | 0 |
| D fixed mix, sRGB | 0.70 | 10 | 12.8 deg | 0.50 | 0 | 0 |
| E Radix generator | 0.90 | 6 | 7.3 deg | 0.50 | not counted | 0.003 |
| F recommended | 0.59 | 0 | 2.0 deg; 34 with yellow shift | 0.51 | not counted | 0.025 |

\* Measured in OKLCH hue, so it penalizes HCT for using a different hue model. It is disagreement, not proof of error.

1,500 random brands, one fixed step per role, percent passing (light / dark):

| | Text 700 on page, card, muted | One foreground across solid 600-800 | 800 on subtle 100-300 | Border 500 at 3:1 |
|---|---|---|---|---|
| A | 100 / 100 | 100 / 88 | 56 / 100 | 100 / 0 |
| B | 100 / 100 | 12 / 0 | 100 / 100 | 0 / 0 |
| C, F | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |
| D OKLab | 68 / 77 | 57 / 76 | 88 / 98 | 56 / 67 |

**Fairness warning.** C and F pass because I set targets for these surfaces and roles. A and B are not disqualified by this table: they also have a universal mapping if you choose other steps. First step that works for every random brand (light / dark):

| | Text | 3:1 border | Text on subtle |
|---|---|---|---|
| A | 700 / 700 | 500 / 600 | 900 / 800 |
| B | 700 / 700 | 600 / 600 | 800 / 800 |
| D OKLab | 900 / 950 | 800 / 900 | 900 / 900 |
| D, brand at 950 | none | none | none |
| F | 600 / 700 | 500 / 500 | 700 / 700 |

What separates them is a **changed foundation** (400 brands; text 700 / 800-on-subtle / border 500):

| Page | A | B | D | F, targets re-derived |
|---|---|---|---|---|
| Cream #F4EFE6 | 100 / 52 / 20 | 100 / 100 / 0 | 53 / 71 / 41 | 100 / 100 / 100 |
| Soft dark #1E1E2E | 51 / 100 / 0 | 0 / 100 / 0 | 66 / 94 / 62 | 100 / 100 / 100 |
| Mid dark #2B2D31 | 0 / 100 / 0 | 0 / 100 / 0 | 51 / 55 / 52 | 100 / 100 / 100 |

Fixed curves only suit the background they were tuned for. Themes with custom foundations need solved steps.

Radix uses other roles, so it was tested natively (500 brands x 2 modes): step 11 on step 2 meets AA in 92.5%; its chosen foreground on step 9 meets AA in **57.4%**; the exact brand is replaced in 11.5%.

## 3. Primary-source findings

**OKLab / OKLCH**
- It is a least-squares fit assuming normal viewing conditions; lightness and chroma were fitted to CAM16-generated data, which its author says cannot show which model best matches human perception. DOCUMENTED https://bottosson.github.io/posts/oklab/
- An independent critique wants more contrast near black, but finds its hue linearity is much better than CIELAB. DOCUMENTED https://raphlinus.github.io/color/2021/01/18/oklab-critique.html
- A 2026 preprint reports STRESS 47.35 for OKLab against 29.20 for CIEDE2000 on COMBVD (lower is better). DOCUMENTED, preprint by a competing space's author. https://arxiv.org/html/2602.23010
- OKLCH L does not determine WCAG contrast. At L 0.55, C 0.14, contrast with white ranges 4.54 to 5.26 by hue. VERIFIED

**HCT**
- Tone is CIELAB L*, a function of luminance, so it is already a contrast-aware scale. VERIFIED in package source `contrast/contrast.js`.
- A tone gap of 50 gives at least **4.49:1**, just under AA; 40 gives 3.17:1. Tone 50 on white is about 4.48. VERIFIED by computation.
- Material treats dark yellow-green (hue 90-111, chroma >16, tone <65) as "disliked" and lifts it to tone 70. VERIFIED `dislike/dislike_analyzer.js`
- Material's 2021 color spec itself moves tones through contrast curves and tone-delta pairs, not fixed tones alone. VERIFIED `dynamiccolor/color_spec_2021.js`
- npm 0.4.0 does not load in native Node 22 ESM (`ERR_MODULE_NOT_FOUND`, extensionless imports). It works bundled. VERIFIED

**Contrast-calibrated systems**
- USWDS grades map to luminance bands; a difference of 50 gives AA text, 40 AA large text, 70 AAA. DOCUMENTED https://designsystem.digital.gov/design-tokens/color/overview/
- Leonardo 1.1.0 landed within 1.3% of every requested ratio, but **71 of 198 values were slightly below the request**, consistent with rounding. Its dark steps were very saturated (#0C0075, #3C1100 at 1.2:1). VERIFIED, using its deprecated `colorspace` option spelling.
- Ratios multiply along a monotone scale: step contrast = target_i / target_j. That is why a few targets can guarantee all pairs. INFERRED from the WCAG formula, consistent with results.

**Radix custom generator** VERIFIED, source: https://github.com/radix-ui/website/blob/main/components/generate-radix-colors.tsx
- Finds the two closest hand-made scales by dE-OK, mixes them, replaces hue with the brand's, scales chroma (capped at 1.5x source), then bends lightness toward the given background with a Bezier curve.
- Step 9 is the brand, unless it is within dE 25 of step 1; then a scale color replaces it. #FACC15 became #FFD200 and #FFACCB became #D05C8E in light mode.
- White or black brands get the gray scale.
- Foreground is white unless |APCA Lc| < 40. That explains the 57% AA result.
- Alpha: picks black-ward or white-ward direction and extracts the smallest alpha reproducing the solid color.
- Radix guarantees Lc 60 and Lc 90 for steps 11 and 12 on step 2, not WCAG. DOCUMENTED https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale In shipped light scales, step 11 on step 2 is below 4.5 for teal, jade, green, orange, yellow and amber (4.25-4.49). VERIFIED

**Tailwind v4.3.5** VERIFIED in `theme.css`: hand-tuned per hue, not one formula. Chroma peaks around 500-600 for blue, violet and red but at 400 for yellow. Yellow's hue travels from 102 to 54 as it darkens. That is evidence against strict constant hue.

**Gamut mapping**
- CSS Color 4 (Candidate Recommendation Draft, 17 Dec 2026) now permits three algorithms: binary search with local MINDE, EdgeSeeker and Ray Trace. Browsers can therefore differ. DOCUMENTED https://www.w3.org/TR/css-color-4/
- On 2,561 out-of-gamut colors: naive clipping shifted hue by up to 66 deg and L by up to 0.22; CSS MINDE up to 20 deg and 0.019; plain chroma reduction 0 and 0, keeping slightly less chroma (51% vs 55%). VERIFIED
- Decision: map at build time with constant-L/h chroma reduction and emit hex. Never ship out-of-gamut `oklch()`.
- P3: an sRGB brand should not be boosted; that breaks "exact brand". Emit P3 only for P3 input, and check it separately because contrast changes. INFERRED

**WCAG and APCA**
- WCAG 2.2 AA is the target. Values are not rounded: 4.499 and 2.999 fail. DOCUMENTED https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html , https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
- Decorative borders do not need 3:1; a border needed to identify a control does. Focus indicators need 3:1 against adjacent colors. Inactive controls are exempt. Same source.
- WCAG 3 (Working Draft, 10 Sep 2026): "The contrast algorithm used in WCAG 3 is yet to be determined." DOCUMENTED https://www.w3.org/TR/wcag-3.0/ (I read the first part of the document only.)
- APCA was removed from the WCAG 3 draft in July 2023. DOCUMENTED, secondary https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html
- `apca-w3` has a restrictive custom license: web-content use only, no altered constants. VERIFIED in package. Keep it optional and out of core; seek legal review before bundling.

**Dark-mode chroma and Helmholtz-Kohlrausch**
- Saturated colors look lighter than their luminance suggests; the effect depends on hue and is weakest in yellow. DOCUMENTED https://en.wikipedia.org/wiki/Helmholtz%E2%80%93Kohlrausch_effect Neither WCAG nor OKLab nor L* includes it, so "equal contrast" does not mean "equally bright". I did not quantify it: I could not confirm a model's coefficients.
- Radix's 23 chromatic scales give **no support for desaturating solids in dark mode**: step 9 is identical in both modes in all 23. Step 11 text chroma falls slightly (0.146 to 0.135), and dark subtle step 3 is *more* chromatic (0.029 to 0.051). VERIFIED
- Material 2's advice to desaturate in dark themes is widely cited, but the page did not return enough text to verify it.

## 4. Contrast resolver (VERIFIED)

**Does a solution always exist?**
- One solid color: yes with white and pure black; the worst case is 4.58:1. The ink can be no lighter than about **#060606**. With #0A0A0A, 1.16% of colors have no passing foreground; with #18181B, 6.8%; with #1F2937, 16.6%. So shadcn-style near-black foregrounds need a pure-black fallback.
- Solid + hover + active, one foreground: always solvable if states move *away* from the foreground. If hover always darkens, 19% of random brands have no shared foreground; always lightening, 16%.
- Text over several backgrounds: each background allows two luminance intervals. Intersect them for an exact yes/no answer (0 disagreements with brute force in 20,000 sets). For unrelated backgrounds, failure is common: 44% for two, 67% for three. Surfaces on one side of the theme are solvable.
- Dark text needs the darkest background at Y >= 0.175. Light text needs the lightest at Y <= 0.183. Mid-gray surfaces are the danger zone.

**The product conflict.** Exact brand + AA is always possible, but often means dark text where people expect white. For 28% of random colors, WCAG forces a dark foreground while APCA rates white higher.

| Brand | White | Black | Darkened until white passes |
|---|---|---|---|
| #EF4444 | 3.76 | 5.58 | #DF3337, dE 0.044 |
| #3B82F6 | 3.68 | 5.71 | #2C72E5, dE 0.050 |
| #F97316 | 2.80 | 7.49 | #C35600, dE 0.126 |
| #FACC15 | 1.53 | 13+ | #8F7400, dE 0.298: no longer yellow |

Offer `solid: 'exact' | 'prefer-white'`. Limit prefer-white to small shifts (about dE 0.05-0.06) and otherwise keep the exact color. `source` stays exact in both.

**Fallback order**
1. Preferred step. 2. Another step in the family, nearest first. 3. Same luminance interval with less chroma. 4. Opposite polarity. 5. If intervals do not intersect, fail and name the conflicting backgrounds, then suggest splitting the token or changing a surface. Never silently change `source`.

**Rounding.** Solving in floating point and then rounding to hex falls below 4.5 in **53%** of cases. Solve on the rounded hex.

**State edge case.** State steps collapse in about 0.8% of colors: a white button cannot get lighter on hover. When headroom is large, reverse direction.

## 5. Alpha and translucency (VERIFIED)

**Alpha scales**
- Derive alpha from the finished solid step against the page, using the smallest alpha that reproduces it. Pick direction **per channel**: max channel error 0. Radix uses one direction for all channels; 467 of 7,200 steps missed by more than one level, up to 10, in my run.
- "Brand at t% opacity" is close to "OKLab mix at t%" but not equal: mean dE 0.016, max 0.051. It cannot represent steps past the brand.
- An alpha step matches its solid only on its reference background. Constraints must use the composited result on every allowed surface. Alpha subtle 100-300 with text 800 held on card and muted (minimum 4.54); text 700 failed in dark on both for every brand.
- Chrome compositing differed by one level from both plain rounding (36% of channels) and Radix's assumed formula (28%). Largest contrast change was 1.6%. Require about 2% margin on composited pairs, for example 4.6. Tested in one headless Chrome setup only.

**Glass over unknown content**
Source-over is monotone per channel, so the worst case is always a fully black or white backdrop. 200,000 random backdrops never broke that bound. `blur` averages the backdrop and keeps it in range, so it **does not improve the guarantee** (INFERRED; same for backdrop saturation or brightness, which are clamped).

| Glass, text | Minimum opacity for 4.5 over anything | For 3:1 |
|---|---|---|
| White, #0A0A0A | 47.3% | 36.3% |
| White, #525252 | 77.1% | 63.0% |
| White, #737373 | 97.5% | 80.6% |
| White, blue text 700 | 85.0% | 69.7% |
| #171717, #FAFAFA | 60.2% | 47.2% |
| #171717, #A1A1A1 | 85.6% | 74.4% |
| #171717, blue text 700 | 90.8% | 79.1% |

Honest promise: AA for primary text above a computed minimum opacity; muted or brand text only on near-opaque glass; nothing for text placed straight on unknown content. Excluded: ancestor `opacity`, `mix-blend-mode`, translucent text without its own check, and borders against the outside content.

## 6. Specific questions settled

**Is pure mixing good enough? No.**
- With a fixed 500 = brand, step number says nothing about contrast. Yellow on white: text 700 is 3.0:1, border 500 is 1.4:1.
- White on white collapses steps 50-500 to one color. Near-black on dark does nearly the same.
- If the brand is step 950 (the literal "how much was mixed in"), no step works as text for every brand. A second pole, ink, is required.
- sRGB mixing drifts hue by up to 12.8 deg. Mix in OKLab.
- The path itself is sound: no luminance reversals in 2,000 tested.

**Does a flipped scale work? Yes for semantics, with costs.** Text 700, border 500 and on-subtle 800 use the same number in both modes, at 100%.
- It breaks the habit `bg-600 text-white`: with step 600 at 5:1 against a near-black page, white fails on 100% of brands in dark.
- Raw `primary-600` changes meaning between modes and will surprise Tailwind users. Components should use semantic tokens; document primitives as background-relative.
- The brand lands on different numbers per mode.

**Unusual brands**
- Achromatic: ignore hue when chroma < about 0.02, or noise becomes a tint.
- Near-background (contrast < 1.2; about 1-1.5% of random colors): keep `source`, but use step 950 as solid. White in light and #18181B in dark need this.
- Radix's cutoff is too aggressive here: it also replaces yellow and pink.
- Very bright (#00FF88, #FACC15): exact solid with dark text. Text, borders and rings must use darker steps in light mode. #00FF88 on white is 1.34:1, so the button edge is faint; WCAG does not require an edge when the label identifies it. Offer an optional border.
- Yellow: constant hue gives olive when darkened. Shift hue toward 58 deg as it darkens, light mode only, hue 70-115. Expose an off switch. #FACC15 text 700 becomes #8A5100.

**Brand red versus danger.** #EF4444 and #DC2626 differ by dE 0.061. Reaching 0.10 by hue alone takes 28 deg, which gives pink #E6428C or orange #D46A00, colliding with other meanings. So do not auto-shift. Let danger keep its own value or alias primary, warn below about dE 0.10 (my heuristic, not a standard), and tell adapters to distinguish destructive actions with label, icon or outline style.

## 7. Library choice (VERIFIED)

| | Version, published | License | Bundle min / gzip | 20k round trips | Notes |
|---|---|---|---|---|---|
| culori | 4.0.2, Jun 2025 | MIT | 18 / 7 KB (`/fn`) | 22 ms | Repo active Dec 2026; types separate |
| colorjs.io | 0.7.1, Jul 2026 | MIT | 45 / 19 KB (`/fn`) | 268 ms | Most active; pre-1.0 |
| @texel/color | 1.1.11, Jan 2026 | MIT | 7 / 3.5 KB | 17 ms | Default gamut maps can move lightness; use `MapToL` |
| Material utilities | 0.4.0, Jan 2026 | Apache-2.0 | 88 / 20 KB | n/a | Broken in native Node ESM |

The first three agreed to about 1e-15 with zero hex errors. **Use culori/fn**, with colorjs.io as a test oracle. Color.js breaking changes are real: Radix's generator produced NaN on 0.7.1 and worked on its pinned 0.5.2.
At build time size hardly matters. It matters only for optional runtime helpers, where a contrast function needs no library.

## 8. Effect on earlier positions

- **B, partly wrong.** Direction, flipping and independent modes hold. Fixed mixing amounts do not.
- **D, holds, with a visible price.** Exact brand often means black text. Near-background brands cannot be the solid.
- **F, holds.** Resolution must cover sets of surfaces and states, on rounded hex. "Always resolvable" is false for arbitrary overrides.
- **G, supported.** Alpha usage changes results enough that adapters must declare the surfaces beneath.
- **OKLCH vs HCT vs contrast** is less important than it looks. All three can be made to work; the deciding factor is solving against the actual surfaces.

## 9. Not checked

Real displays, user preference, color-vision deficiency, P3 contrast, Safari and Firefox compositing, a quantified brightness effect, alpha text on alpha surfaces, tinted-foundation visuals, and data-visualization ramps. Random sRGB brands are not distributed like real brand colors.

## 10. Owner decisions

1. For colors like #EF4444: black text on the exact brand, or white text on a slightly darker button? I suggest prefer-white within dE 0.06.
2. Is it acceptable that the brand has no fixed step number?
3. Is the yellow-to-amber shift on by default? I suggest yes.
