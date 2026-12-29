# Testing

Bun test is the primary suite. Random colors come from a seeded generator, so a failure is reproducible.

| Area      | Cases                                                                                                                                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color     | Hex parsing, WCAG extremes, 2000 random colors against `culori`, OKLCH round trip, gamut mapping keeps lightness and hue                                                                                                     |
| Engine    | 12 difficult brands in every appearance, 3000 random brands, random colors in every role, custom surfaces, monotonic scales, distinct states, dark subtle visibility, overrides, issues, three visibly different appearances |
| Config    | Every rejection names its option and throws `TypeError`                                                                                                                                                                      |
| CSS       | Both modes declare the same tokens, every reference resolves in its own block, prefix handling                                                                                                                               |
| shadcn/ui | Known stock failures reproduced, every style over difficult and random brands with an exact list of allowed failures, every variable declared and mapped                                                                     |
| Spartan   | Known stock failures reproduced, all six styles over difficult and random brands with an exact list of allowed failures, dark selector                                                                                       |
| Command   | Every rejection and exit code, drift, reformatting, CRLF, foreign files, links, `init` choices, preview without requests, generated CSS unchanged by Prettier                                                                |
| Packaging | The packed package installed offline and run in ES module, CommonJS and untyped projects. Export list, Node and Bun smoke from the built output, declarations checked without Node types, `npm pack --dry-run`               |

`apps/shadcn-demo` and `apps/spartan-demo` render real components. Comparing their rendered colors with the checker is a manual step in Chrome.

Not covered yet: other browsers, color-vision deficiency, forced colors.
