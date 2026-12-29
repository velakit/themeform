# CLI conventions for generators that commit their output

Date: 2026-12-29. macOS, Node 22.22.1, npm 10.9.4. Installed with `npm i --ignore-scripts` in fresh temp directories.
Labels: **O** observed by running it or reading the installed code; **D** documented or stated in an issue; **I** inferred.
Existing evidence is in `docs/research/platform.md` section 4 (file ownership, jiti vs native loading) and `demand.md`. It is not repeated here.

Versions: @pandacss/dev 2.8.0, style-dictionary 5.8.1, @terrazzo/cli 2.11.0, @designtools/tokens 0.19.1, hextimator 0.16.0, @graphql-codegen/cli 8.0.1, drizzle-kit 0.31.11, @tanstack/router-cli 1.168.4, openapi-typescript 7.13.0, prettier 3.10.3, @tailwindcss/cli 4.3.5, shadcn 4.24.1, tailwind-config-viewer 2.0.4, @sveltopia/colors 0.3.0.
**Not run:** Prisma (version 8 has moved to another repository; it was not installed), Storybook, Windows, Node below 22.22.

## 1. Recommended behaviour

| Topic | Choice | Basis |
|---|---|---|
| Config name | `<tool>.config.{ts,mts,js,mjs}`, cwd only, plus `-c, --config <path>` | All config-file tools tested have a flag; only Panda searches parent directories, and it then writes to the wrong place (O) |
| Paths in config | Relative to the **config file** | Deliberate departure: four of four config tools tested from another directory use cwd, and all four then failed or wrote to the wrong place (O) |
| Config export | Object, or promise of one. Reject arrays and functions with a clear error | Panda does exactly this (O); Terrazzo accepts an array or promise and silently writes nothing (O) |
| Multiple files | An `outputs` list in the config | graphql-codegen `generates`, Style Dictionary `platforms.files` (O) |
| Missing config | Exit 2, name the directory searched and the file names, suggest `init` or `--config` | Panda and Terrazzo messages (O) |
| Foreign file at the target | Refuse without `--force`; recognise our own header | Nobody tested does this: 7 of 7 overwrote it silently (O) |
| Header | Tool name, "do not edit", how to regenerate, algorithm version. No timestamp | Style Dictionary removed its default timestamp (D) |
| Unchanged content | Do not write | Panda, graphql-codegen, TanStack, Tailwind and Prettier preserve mtime (O) |
| Write | Validate all, then make parent directories, write temp file, rename | TanStack does temp and rename (O); two tools crash on a missing directory (O) |
| Line endings | Write LF. Ignore CRLF differences in `check`, and do not rewrite for them | 4 of 4 checkers report a false failure on CRLF (O) |
| Check | `check` command, also `generate --check` as an alias if cheap | Panda has both (O); the flag is the common form (O) |
| Exit codes | 0 fine; 1 out of date; 2 config, validation or usage error | Prettier uses this split (O, D) |
| Check output | One line per file with a reason (missing, stale, edited, formatting only), then the command to run | designtools gives reasons (O); openapi-typescript does not name the file (O) |
| `--json`, GitHub annotations | `--json` later; no annotations at first | Only Panda has them, and its annotations omit stale files (O) |
| Watch | Leave out of the first release. If added, reload in a child process | Native re-import does not refresh imported files (O) |
| `init` | Small: write a config, never overwrite, print the `@import` line | Panda `init` keeps an existing config (O) |
| Preview | Self-contained static HTML file; `--open` optional | No server to secure; sections 6 and 9 |
| Color | `util.styleText` | Honours `NO_COLOR`, `FORCE_COLOR` and TTY (O) |
| Arguments | `util.parseArgs`, errors caught and reworded | Strict by default (O); uncaught in Terrazzo it prints a stack trace (O) |

## 2. Config

| Tool | Names | Search | Promise / array / function | Paths relative to |
|---|---|---|---|---|
| Panda | `panda.config.{ts,js,mjs,mts,cts,cjs}` | walks up | yes / error / error | cwd |
| Terrazzo | `terrazzo.config.{ts,js,mts,cts,mjs,cjs}` | cwd | silent no-op / silent no-op / not tested | cwd |
| Style Dictionary | `config.json`, then `config.js` | cwd | not tested | cwd |
| drizzle-kit | `drizzle.config.ts`, `drizzle.config.json` (others not checked) | cwd | not tested | cwd |
| graphql-codegen | cosmiconfig list, `codegen.*` | cwd | not tested | cwd |
| TanStack | `tsr.config.json` (optional) | cwd | n/a | not tested |
| designtools, hextimator | none, flags only | n/a | n/a | cwd |

All O, from runs or installed source. `defineConfig` exists in Panda, Terrazzo and drizzle-kit; graphql-codegen uses a type, `CodegenConfig`.

What went wrong from another directory (all O):
- **Panda** in a nested directory found the parent config, then wrote 74 files into `nested/styled-system` with exit 0. In the same place `codegen --check` reported "missing: 74".
- **Style Dictionary** run in a directory without tokens wrote an empty `:root {}` and exited 0.
- **drizzle-kit** with `--config=../drizzle.config.ts` failed: "No schema files found for path config ['./src/schema.ts']".
- **Terrazzo** with an absolute `-c` path from a subdirectory could not find `tokens.json`.

Style Dictionary users ask for config-relative paths ([809](https://github.com/style-dictionary/style-dictionary/issues/809), open, 0 reactions). This is weak demand, but the failures above are silent.

**Broken `--config` (O, D).** Terrazzo 2.11.0 passes a relative path straight to `import()`, so it resolves against the CLI's own file ([918](https://github.com/terrazzoapp/terrazzo/issues/918)). A missing file falls back to the default config. The user sees "Node 22.0 and older will no longer work" on Node 22.22. Use `pathToFileURL(resolve(cwd, path))`.

**Do not load the user's bundler config.** Terrazzo 2.10 started Vite to load its config and so ran the project's own Vite plugins ([891](https://github.com/terrazzoapp/terrazzo/issues/891), D).

**Loading TypeScript without dependencies** (O unless noted):
- Node enables type stripping by default from 22.18 (D, [docs](https://nodejs.org/docs/latest-v22.x/api/typescript.html)). A range of `>=22` therefore includes versions where a `.ts` config fails. Require `>=22.18`, or document `.mjs` for older versions.
- In a package without `"type": "module"`, a `.ts` config with ESM syntax prints a 520-byte `MODULE_TYPELESS_PACKAGE_JSON` warning on every run. `.mts` prints nothing. Style Dictionary users see the same warning. Have `init` write `.mts` in such packages, or filter that one warning code; both worked.
- `enum` gives `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`. Catch it, and `ERR_MODULE_NOT_FOUND`, and explain them.
- Demand for TypeScript configs is the strongest signal found here: tailwind-config-viewer [99](https://github.com/rogden/tailwind-config-viewer/issues/99) has 43 reactions and [72](https://github.com/rogden/tailwind-config-viewer/issues/72) has 12.

## 3. Output

| Tool | Path set in | Overwrites a foreign file | Unchanged: mtime kept | Creates directories | Header |
|---|---|---|---|---|---|
| Panda | config or `--outdir` | yes | yes | yes | none seen |
| Style Dictionary | config | yes | no | yes | "Do not edit directly, this file was auto-generated." |
| Terrazzo | config | yes | no | yes | "Autogenerated by Terrazzo. DO NOT EDIT!" |
| designtools | `--out` | yes | no | **no, stack trace** | "Generated by ... v0.19.1 (seed e103cf78) - do not edit by hand" |
| hextimator | `-o` | yes | not tested | **no, ENOENT** | none |
| graphql-codegen | config | not tested | yes | yes | none by default |
| TanStack | config | yes | yes | not tested | `eslint-disable`, `@ts-nocheck`, and advice to exclude the file from linters and formatters |
| openapi-typescript | `-o` | not tested | not tested | yes | "auto-generated ... Do not make direct changes" |
| Tailwind | `-o` | yes | yes | yes | version and license |
| Prettier | in place | n/a | yes ("unchanged") | n/a | n/a |

All O. The "7 of 7" in section 1 is Panda, Style Dictionary, Terrazzo, designtools, hextimator, TanStack and Tailwind.

- **Pointless rewrites hurt watchers.** Panda [3596](https://github.com/chakra-ui/panda/issues/3596) describes reload storms in Vite and a second webpack compile from identical rewrites (D, fixed; 0 reactions).
- **Atomicity.** TanStack writes a temp file, compares mtime, keeps the file mode and renames (O). Style Dictionary, Terrazzo, designtools and graphql-codegen write directly (O).
- **Validate before writing.** Panda continued past a missing token reference with only a warning (O). Our unmet-contrast errors should stop before any file is touched.

### Formatters and line endings
- After `prettier --write` on its output, designtools `--check` failed and said "the file was edited by hand" (O). It said the same after an LF to CRLF change (O).
- CRLF alone also failed `--check` in graphql-codegen, openapi-typescript and Panda (O). Reported in graphql-codegen [10309](https://github.com/dotansimha/graphql-code-generator/issues/10309), open since 2025-03; 0 reactions (D).
- graphql-codegen [2726](https://github.com/dotansimha/graphql-code-generator/issues/2726), 18 reactions, open: format **before** writing, because formatting afterwards triggers watchers twice. A reply suggests `.prettierignore` (D). [2891](https://github.com/dotansimha/graphql-code-generator/issues/2891) has 12 reactions about the Prettier hook failing.
- Several tools bundled Prettier and regretted it: TanStack [8887](https://github.com/TanStack/router/issues/8887) measures 300 to 450 ms per build; Panda [3691](https://github.com/chakra-ui/panda/issues/3691) wants it removed (D).

How generated CSS fares with default settings (O):

| File | Prettier | stylelint-config-standard | Biome format |
|---|---|---|---|
| designtools | fails | fails (hue units, comment spacing) | fails |
| hextimator | passes | fails | fails |
| Terrazzo, Style Dictionary | pass | pass | fail |
| Hand-written sample with `@theme inline` | passes | fails: unknown at-rule | fails: parse error, Tailwind syntax disabled |

So one format can satisfy Prettier and stylelint, but not Biome too: its default is tabs, and it needs a Tailwind setting for `@theme`. A project already using Tailwind v4 with those linters will have dealt with `@theme` (I).
Ignore comments: `/* prettier-ignore */` covers only the next rule. A `prettier-ignore-start/end` range did not work in CSS. `/* @noformat */` works only with `--check-ignore-pragma`. `/* stylelint-disable */` works. (O)

**Recommendation:** emit text that Prettier's defaults leave unchanged, enforce that with a test, and document one ignore line for other setups. In `check`, compare after CRLF normalisation. If the files are equal once whitespace is removed, say "only formatting differs; add the file to your formatter's ignore list" rather than "stale". Do not bundle or call a formatter.

## 4. Check mode

| Command | Clean | Stale | Error | Writes | Names the file |
|---|---|---|---|---|---|
| `panda codegen --check`, `panda check` | 0 | 1 | 1 | no | only in `--json` |
| `graphql-codegen --check` | 0 | 1 | 1 | no | yes |
| `openapi-typescript --check` | 0 | 1 | 1 (stack trace if the file is missing) | no | no |
| `generate-tokens --check` | 0 | 1 | 1 | no | yes, with a reason |
| `prettier --check` | 0 | 1 | **2** | no | yes |
| `tz check` | 0 | n/a | 1 | no | validates tokens only |
| `drizzle-kit check` | 0 | **0** | 1 | no | does not detect drift |

All O. Prettier's codes are also [documented](https://prettier.io/docs/cli). When both kinds occur, Prettier returns 2 (O).
- **The word `check` is ambiguous.** In Terrazzo it lints the source; in drizzle-kit it said "Everything's fine" after I added a column without generating (O). Say in `--help` that ours does both: validates and compares.
- **Machine output.** Panda `--json` lists every file. `--format github` prints `::warning title=...::` for diagnostics, but for stale files it printed **nothing** and exited 1 (O). No other generator tested offers either.
- **Popularity.** Asked for in graphql-codegen [2872](https://github.com/dotansimha/graphql-code-generator/issues/2872) (11 reactions, 22 comments) and openapi-typescript [1615](https://github.com/openapi-ts/openapi-typescript/issues/1615) (1); both shipped it (D). GitHub code search, rough counts: `graphql-codegen --check` 69, `openapi-typescript` with `--check` in `.github` 272, `panda codegen --check` 5, against about 103,000 for `git diff --exit-code` in workflows (O). Most teams regenerate and diff, so `generate` must also be deterministic and quiet when nothing changes.

## 5. Watch mode
- Present in Panda, Terrazzo, graphql-codegen, TanStack and Tailwind. Absent in Style Dictionary, designtools and hextimator, the closest in size to ours (O).
- Demand in small generators is low: Style Dictionary watch issues have 0 reactions. Larger tools get bug reports instead: graphql-codegen [10388](https://github.com/dotansimha/graphql-code-generator/issues/10388) (14), [9320](https://github.com/dotansimha/graphql-code-generator/issues/9320) (9, wants the watcher dependency optional), Panda [3144](https://github.com/chakra-ui/panda/issues/3144) (9), Tailwind [15750](https://github.com/tailwindlabs/tailwindcss/issues/15750) (8), Terrazzo [541](https://github.com/terrazzoapp/terrazzo/issues/541) (overlapping builds).
- Config reload: Panda bundles the config, tracks its imports and reloaded after I changed an imported file (O). Terrazzo did not: renaming the output file in the config during `--watch` had no effect, and its rebuild code reuses the old config object (O).
- Native Node: importing `config.ts?t=1` refreshed the config but not the file it imports. A child process read both correctly in 47 ms (O).
- Tailwind `--watch` exits when stdin closes unless `--watch=always` (O).
- `node --watch-path=<file> node_modules/.bin/<tool> generate` covers the need without code from us (the flag re-ran a script on change: O; with a real CLI: not run).

## 6. `init`

| Tool | Creates | Existing config | Framework detection |
|---|---|---|---|
| Panda | config and output; `.gitignore` and PostCSS by flag | kept, exit 0 | no; flag or wizard |
| Terrazzo | config and sample tokens, after prompts | not tested | not tested |
| Style Dictionary | copies a starter project, then builds | not tested | no |
| designtools | `tokens.css`, `scale.css`, `tokens.local.css`; `--entry` adds imports | not tested | no |
| shadcn | `components.json`, CSS, dependencies | see below | yes |

- Terrazzo `init` with no terminal chose the defaults and wrote files, while printing "Nothing to do" (O).
- shadcn detects framework, Tailwind version, alias and CSS file. `shadcn info --json` returned `"tailwindCss": "src/app.css"` in a bare Vite project **without** `components.json` (O). After `init` the path is `components.json` > `tailwind.css` (`shadcn-output.md`).
- `shadcn add button -y` with no `components.json` and no terminal printed a prompt and exited **0** without adding anything (O). Never prompt without a TTY; exit 2.
- Overwriting on init draws complaints: shadcn [2030](https://github.com/shadcn-ui/ui/issues/2030), 7 reactions (D).

For us: read `components.json` if present to choose the shadcn output and to name the CSS file in the printed instructions. Do not edit that CSS file; `platform.md` shows how fragile such edits are.

## 7. Preview

| Approach | Example | Notes |
|---|---|---|
| Static export | `tailwind-config-viewer export`; `@eslint/config-inspector build` | 1.5 MB directory in the former (O). The latter is documented (D) |
| Local server, own UI | `tailwind-config-viewer`, `sveltopia colors dev` | Both listen on **all interfaces** (O); sveltopia answered a request with a foreign `Host` header (O) |
| Local server, hosted UI | `panda studio`; drizzle-kit studio | See below |
| Hosted playground | hextimator, idk-themetron | Not opened from the CLI (O from `--help`) |
| Hosted, state in URL hash | designtools web component | "nothing reaches the server" (D, README) |
| Storybook | storybook-design-token | 54,000 downloads a week; needs Storybook |
| Planned | `tz lab` | In the help, but the code throws "tz lab not available yet" (O) |

What a safe server needs, from Panda Studio (O): binds 127.0.0.1, random token per run, 401 without it, 403 for a foreign `Host`, `postMessage` limited to one origin. Its interface still loads from a hosted site, so it needs a network. drizzle-kit studio's help gives 0.0.0.0 as its default host (O).

**Demand.** tailwind-config-viewer has 482,000 weekly downloads and @eslint/config-inspector 1.3 million, so viewing a config is popular (O; includes CI and transitive installs). Its requests are about TypeScript, custom CSS (12) and Storybook export (11), not live editing (O). `demand.md` already finds that a CLI without a preview goes against the evidence. I found no request for a preview in hextimator or Style Dictionary trackers with the searches used.

**Recommendation:** `preview` writes one HTML file with inline CSS and no external requests, prints its path, and opens it only with `--open`. Put it in the system temp directory or an explicit `--out` so it is not committed by accident. Escape every config string and add a restrictive CSP meta tag (I). A module script loaded from `file://` is blocked by browsers, so any script must be inline (I, not run). Real component rendering stays in the docs site; the hash link can come later.

## 8. Terminal conventions

| Tool | `--version` | Unknown command | Unknown flag |
|---|---|---|---|
| Panda | 0 | 1; usage to stdout | not reported: "Cannot find config" |
| Style Dictionary, shadcn | 0 | 1 | 1 |
| Terrazzo | 0 | 1, "No config file found" | 1, stack trace |
| designtools | **1, not supported** | 1 | 1 |
| hextimator | 0 | 1 (reads it as a color) | 1 |
| graphql-codegen | 0 | 1, missing config | not reported: missing config |
| drizzle-kit, TanStack | 0 | 1 | **0**, prints help |
| Tailwind | **ignored, builds CSS** | 1 | **0**, ignored, builds CSS |
| openapi-typescript | 0 | 1, stack trace | 1, stack trace |
| Prettier | not tested | n/a | warns, continues |

All O. A mistyped `--chek` in CI must never pass, so an unknown flag has to fail.

Color (O, with `TERM=xterm-256color`): Panda, Terrazzo, graphql-codegen, Tailwind, Prettier, shadcn and `util.styleText` obey `NO_COLOR` on a terminal. Style Dictionary, drizzle-kit and openapi-typescript ignored it. Panda's `--help` sent color codes into a pipe. The standard says an empty `NO_COLOR` does not count ([no-color.org](https://no-color.org), D); `styleText`, shadcn and graphql-codegen treat empty as set, which is harmless.
`styleText` checks stdout by default. Pass `{ stream: process.stderr }` when writing errors there (D).

Streams (O): errors go to stderr in most tools, but drizzle-kit prints errors to stdout. hextimator and Tailwind send the result to stdout and status to stderr, which allows piping. For us: results and `--json` to stdout, errors and warnings to stderr.

## 9. Complaints to avoid

| Problem | Evidence | Reactions |
|---|---|---|
| Silent failure: exit 1 without the cause | drizzle [5521](https://github.com/drizzle-team/drizzle-orm/issues/5521) | 55 |
| No TypeScript config | tailwind-config-viewer [99](https://github.com/rogden/tailwind-config-viewer/issues/99) | 43 |
| No top-level await in config | drizzle [1982](https://github.com/drizzle-team/drizzle-orm/issues/1982) | 35 |
| Formatting after writing | graphql-codegen [2726](https://github.com/dotansimha/graphql-code-generator/issues/2726) | 18 |
| Hangs after "Reading config file" | drizzle [4451](https://github.com/drizzle-team/drizzle-orm/issues/4451) | 18 |
| ES module config unsupported | tailwind-config-viewer [92](https://github.com/rogden/tailwind-config-viewer/issues/92) | 14 |
| Watch breaks on some paths | graphql-codegen [10388](https://github.com/dotansimha/graphql-code-generator/issues/10388) | 14 |
| `init` overwrites | shadcn [2030](https://github.com/shadcn-ui/ui/issues/2030) | 7 |
| Unstable output order | graphql-codegen [2402](https://github.com/dotansimha/graphql-code-generator/issues/2402) | 3 |
| CRLF fails the check | graphql-codegen [10309](https://github.com/dotansimha/graphql-code-generator/issues/10309) | 0 |
| `--config` ignored | Terrazzo [918](https://github.com/terrazzoapp/terrazzo/issues/918) | 0 |

## 10. Limits
- Only macOS and Node 22.22.1. CRLF was simulated by rewriting files, not by a Windows checkout.
- Prisma and Storybook were not run. Style Dictionary, drizzle-kit and graphql-codegen were not tested with array or function configs.
- GitHub searches matched titles and some bodies, so missing results are weak evidence. Code-search counts are approximate and include forks and copies.
- Temp-file-and-rename was read in TanStack's code. No tool was interrupted mid-write to test it.
