# Contract (draft v0.1)

Normative behaviour for Themeform. MUST describes acceptance behaviour. Changes are recorded in [docs/DECISIONS.md](../../docs/DECISIONS.md). Planned work is in [ROADMAP.md](ROADMAP.md).

## 1. Configuration

- `brand.primary` is the only required input. `secondary`, `accent`, `neutral`, `success`, `warning`, `danger` and `info` are optional. `colors` adds any number of named families.
- A color is an opaque hex string (`#rgb` or `#rrggbb`), or `{ color, onSolid? }`.
- Missing `neutral` is derived from the hue of `primary`. Missing status colors use fixed defaults. Missing `secondary` and `accent` are omitted: they are brand decisions, so they MUST NOT be invented.
- Names in `colors` are lower-case kebab-case and MUST NOT reuse a brand name or `surface`, `content`, `border` or `ring`.
- Invalid configuration and unknown options throw a `TypeError` that names the option.
- The same configuration MUST give the same output. The input is never mutated. There is no I/O and no global state.

## 2. Color

- Every output color is an opaque lower-case sRGB hex string.
- Contrast is the WCAG 2.2 ratio, measured on the final hex string and never rounded up.
- A color outside sRGB is brought in by reducing OKLCH chroma. Lightness and hue are kept.

## 3. Surfaces

- Each mode has four surfaces: `canvas`, `raised` (cards), `overlay` (menus, dialogs) and `muted`.
- `appearance` sets their tint: `neutral` is pure gray, `balanced` (default) tints the page and keeps light cards white, `expressive` tints every surface, cards included.
- A surface is never more colorful than the neutral family it takes its hue from. A gray brand therefore gives gray surfaces in every appearance.
- `surfaces.light` and `surfaces.dark` replace individual surfaces with exact colors. Everything else is solved against the result. A set that leaves no room for readable text throws.

## 4. Scales

- Every family has steps `50` to `950` in each mode. `50` is the lightest and `950` the darkest in both modes. Light and dark values differ.
- A step is the first color on the path background → brand → ink that reaches the step's contrast target. Targets come from the theme's surfaces, so they change when the surfaces do.
- The exact input color is kept as `source`, outside the scale. It has no fixed step number.
- In light mode, yellows turn toward amber as they darken, because a constant hue turns olive.

## 5. Roles

- `solid` MUST be the exact input color in both modes. The one exception is `neutral`, whose solid is a scale step so that it contrasts with each mode.
- `onSolid` is white when white reaches 4.5:1, else the family's `950`, else black.
- `solidHover` and `solidActive` darken the fill. They lighten it instead when darkening would drop a passing label below 4.5:1, or when the fill is too dark for a darker state to be seen.
- `outline` is a 3:1 edge for the solid fill. It is present only when the fill is under 3:1 on some surface.
- `subtle`, `subtleHover` and `subtleActive` are tints. In dark mode they reach at least 1.25:1 against the canvas, raised and overlay surfaces.
- `text` reads on every surface and on its own tints. `border` reaches 3:1 on every surface.
- `border.default` is decorative and carries no contrast promise. `border.control` and `ring` reach 3:1.

## 6. Contrast report

- `contrast` lists every promised pairing with its measured ratio, minimum and result.
- Generated values MUST pass: 4.5:1 for text, 3:1 for borders and the ring.
- An explicit `onSolid` is used as given. If it fails, the pairing is reported in `issues` as `CONTRAST_BELOW_MINIMUM` with severity `error`. It is never replaced.
- A chromatic primary within 28° of the danger hue gives the warning `DANGER_RESEMBLES_PRIMARY`. Colors are not changed.
- Pairings outside this list, transparency and content over images are not covered.

## 7. CSS

- `toCss` writes one block for `:root, .light` and one for `.dark`. Both declare every token, so a mode nested inside the other resolves correctly.
- Steps and sources are literal values. Roles are `var()` references whenever they equal a step or a source. A missing `outline` is written as `transparent`.
- The default prefix is `tf`. The output needs no runtime.

## 8. Tailwind CSS and shadcn/ui

- Themeform changes CSS variables only. It never edits components and never asks users to.
- `toTailwind` is `toCss` plus a Tailwind CSS 4 `@theme inline` block with one color utility per token. Tailwind CSS 3 is not supported.
- `toShadcn` is `toCss` plus every shadcn/ui color variable, declared in both modes, and a full `@theme inline` map. Variables refer to Themeform tokens. A prefix that makes a Themeform variable clash with a shadcn/ui one, such as an empty one, throws.
- `--primary` is the exact brand color. shadcn/ui also uses it for link text, so links are only as readable as the brand color. With `primary: 'readable'` it is a scale step that passes in both jobs.
- `--secondary`, `--accent` and `--muted` are neutrals, as in every shadcn/ui theme. A brand's secondary and accent colors are not mapped to them.
- `style` names the component style. `luma` and `rhea` get a softer `--input`, because they fill whole fields with it. `new-york` gets a darker `--destructive` in dark mode, because it paints white text on it.
- Extra variables: `success`, `warning`, `info` (each with `-foreground`), `destructive-foreground` and `primary-text`. No shadcn/ui component uses them.

## 9. shadcn/ui checker

- `checkShadcn` measures any theme, given as hex or `oklch()` values, against the pairings shadcn/ui components render. Translucent layers are composited in sRGB and rounded to 8 bits. Missing or unreadable values throw.
- The pairings are read from the shadcn/ui source at a recorded commit. Not included: disabled and decorative states, six recipes that mix colors in OKLCH, the empty marker inside a questionnaire choice, whose own border shows the control, and the white slider thumb of `luma` and `rhea`, which no variable controls.
- `faded` marks a failure where the component fades the color itself and the same color passes at full opacity. It is measured for each theme, never assumed.
- With default surfaces, the matching `style` and `primary: 'readable'`, a generated theme MUST have no failures except these:
  - `faded` ones: focus halos, the focus border of the light delete button, half-transparent placeholders and icons, the small text under a selected calendar day, `trace` descriptions, and the hovered `sera` delete badge;
  - `luma` and `rhea`: switches that are off, and empty checkboxes and radio buttons, which have the same fill (`switch.unchecked`). `--input` also fills whole text fields there, and a value strong enough for them makes the text in those fields unreadable or nearly black;
  - `new-york`, dark mode: the delete button, delete badge and delete bubble. One `--destructive` is both red text and the background of white text.
- With the exact brand color, any other failure MUST involve `primary`.
- Surfaces set by the user are outside this promise. `checkShadcn` reports what they cause.

## 10. Command line

- Commands: `init [color]`, `generate`, `check` and `preview`. Unknown commands, options and arguments MUST fail.
- The configuration is the default export of `themeform.config.ts`, `.mts`, `.js` or `.mjs` in the current directory, or the file given with `--config`. Parent directories are not searched. The export is an object, or a promise of one.
- `outputs` lists the files to write, each with a `format` (`css`, `tailwind`, `shadcn` or `spartan`), a `path` ending in `.css` and the options of that format. Paths are relative to the configuration file, and no two may lead to the same file. `createDesignSystem` ignores `outputs`, so an application can use the same object.
- `generate` validates everything before it writes anything. It creates missing directories, prepares every file before it replaces any, follows links, keeps file permissions, and leaves a file alone when its content is already right.
- Generated files start with a header that says so, without a date or version. `generate` MUST NOT replace a file that does not start with that header unless `--force` is given.
- `check` never writes. It fails when an output is missing or differs from what `generate` would write. Line endings are ignored. A file that differs only in white space is reported as reformatted.
- `generate` and `check` report every contrast problem. A problem fails `check` only with `--strict`, because an exact brand color can make one unavoidable. `faded` pairings are not counted.
- `init` writes a configuration file and nothing else. It never replaces one. It reads `package.json` and `components.json` to choose the format and never asks questions. It says so when it cannot tell the component style.
- `preview` writes one self-contained HTML file that makes no network requests, and follows the same rule about files it did not write. It opens only with `--open`.
- Exit codes: 0 for success, 1 when `check` finds a problem, 2 for wrong usage, an invalid configuration or a file that cannot be read or written.
- Results go to standard output, errors and warnings to standard error.

## 11. Spartan

- `toSpartan`, `spartanValues` and `checkSpartan` follow sections 8 and 9. Spartan uses the same variables with the same meanings, so a style that both kits have gets the same values.
- `style` is `nova`, `vega`, `lyra`, `maia`, `mira` or `luma`.
- Dark variables are declared for `.dark` and `:root.dark`. Spartan's generator writes the latter, which would otherwise win over any `.dark` rule.
- `checkSpartan` uses pairings read from the Spartan source, which differ from shadcn/ui in hover states, radio buttons and calendars. Not included: the rows section 9 leaves out, and tinted chat bubbles.
- The promise of section 9 holds with these exceptions:
  - `faded`: focus halos, the focus border of the light delete button, command placeholders, icons that remove a chip, days outside the month and the small text under a selected day, and `trace` descriptions;
  - `luma`: `switch.unchecked`, as in section 9, and the border of an empty radio button.
