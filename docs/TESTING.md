# Testing

Bun test is the primary suite. Random colors come from a seeded generator, so a failure is reproducible.

| Area      | Cases                                                                                                                                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color     | Hex parsing, WCAG extremes, 2000 random colors against `culori`, OKLCH round trip, gamut mapping keeps lightness and hue                                                                                                     |
| Engine    | 12 difficult brands in every appearance, 3000 random brands, random colors in every role, custom surfaces, monotonic scales, distinct states, dark subtle visibility, overrides, issues, three visibly different appearances |
| Config    | Every rejection names its option and throws `TypeError`                                                                                                                                                                      |
| CSS       | Both modes declare the same tokens, every reference resolves in its own block, prefix handling                                                                                                                               |
| Packaging | Export list, Node and Bun smoke from the built output, declarations checked without Node types, `npm pack --dry-run`                                                                                                         |

Not covered yet: rendering in a browser, UI-kit components, color-vision deficiency, forced colors.
