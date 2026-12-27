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

## Issue codes

| Code                       | Severity  | Meaning                                                 |
| -------------------------- | --------- | ------------------------------------------------------- |
| `CONTRAST_BELOW_MINIMUM`   | `error`   | A value you set fails a promised pairing                |
| `DANGER_RESEMBLES_PRIMARY` | `warning` | Destructive actions need a label or icon to stand apart |
