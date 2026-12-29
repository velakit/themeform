---
title: API
description: Functions, configuration and result types.
---

## `createDesignSystem(config)`

Returns a `DesignSystem`. It is synchronous and has no side effects. Invalid configuration throws a `TypeError` that names the option.

| Option                | Type                                      | Notes                                                    |
| --------------------- | ----------------------------------------- | -------------------------------------------------------- |
| `brand.primary`       | `ColorInput`                              | Required                                                 |
| `brand.secondary`     | `ColorInput`                              | Omitted when absent                                      |
| `brand.accent`        | `ColorInput`                              | Omitted when absent                                      |
| `brand.neutral`       | `ColorInput`                              | Tints surfaces, borders and text. Derived from `primary` |
| `brand.success` etc.  | `ColorInput`                              | `success`, `warning`, `danger` and `info` have defaults  |
| `colors`              | `Record<string, ColorInput>`              | More families. Names are lower-case kebab-case           |
| `appearance`          | `'neutral' \| 'balanced' \| 'expressive'` | How much hue the surfaces carry. Default `'balanced'`    |
| `surfaces.light/dark` | `{ canvas, raised, overlay, muted }`      | Hex strings, each optional                               |

`ColorInput` is a hex string, or `{ color, onSolid? }`.

## `DesignSystem`

| Field           | Contents                                                               |
| --------------- | ---------------------------------------------------------------------- |
| `source`        | Your colors by family, unchanged apart from lower-casing               |
| `light`, `dark` | A `Theme`: `surface`, `content`, `border`, `ring` and `families`       |
| `contrast`      | Every promised pairing with `ratio`, `minimum` and `passes`            |
| `issues`        | Failing pairings and warnings, each with `code`, `severity`, `message` |

A token is `{ value, ref? }`. `value` is the final hex string. `ref` names the step it points at, such as `primary.700`.

## `toCss(system, options?)`

Returns CSS text. `options.prefix` changes the variable prefix from `tf`; an empty string removes it. See [CSS variables](/reference/css/).

## `toTailwind(system, options?)`

`toCss` plus a color utility for every token. Same options. See [Tailwind CSS](/kits/tailwind/).

## `toShadcn(system, options?)`

From `@velakit/themeform/shadcn`. Returns a complete [shadcn/ui](/kits/shadcn/) theme as CSS text.

| Option    | Type                    | Notes                                                                        |
| --------- | ----------------------- | ---------------------------------------------------------------------------- |
| `style`   | `ShadcnStyle`           | `nova`, `vega`, `maia`, `lyra`, `mira`, `luma`, `rhea`, `sera` or `new-york` |
| `primary` | `'exact' \| 'readable'` | Default `'exact'`                                                            |
| `prefix`  | `string`                | As in `toCss`, but it cannot be empty                                        |

`shadcnValues(system, options?)` returns the same theme as `{ light, dark }` objects of hex values.

## `checkShadcn(theme, { style }?)`

From `@velakit/themeform/shadcn`. Returns one result per color pair and mode:

| Field                      | Contents                                                     |
| -------------------------- | ------------------------------------------------------------ |
| `id`, `kind`, `mode`       | Component state, `'text'` or `'shape'`, and mode             |
| `foreground`, `background` | Variables and opacities, such as `destructive/20 on card`    |
| `ratio`, `minimum`         | Measured and required contrast                               |
| `passes`, `faded`          | `faded`: it fails only because the component fades the color |

Without `style`, it checks every current style at once.

## `toSpartan`, `spartanValues`, `checkSpartan`

From `@velakit/themeform/spartan`. The same three functions for [Spartan](/kits/spartan/), with the same options and results. `style` is `nova`, `vega`, `lyra`, `maia`, `mira` or `luma`.

## `defineDesignSystem(config)`

Returns its argument. It gives [`themeform.config.ts`](/reference/cli/) types and completion.

## Issue codes

| Code                       | Severity  | Meaning                                                 |
| -------------------------- | --------- | ------------------------------------------------------- |
| `CONTRAST_BELOW_MINIMUM`   | `error`   | A value you set fails a promised pairing                |
| `DANGER_RESEMBLES_PRIMARY` | `warning` | Destructive actions need a label or icon to stand apart |
