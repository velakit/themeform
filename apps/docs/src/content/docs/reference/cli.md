---
title: Command line
description: Generate your theme files, check them in CI and preview the result.
---

The `themeform` command comes with `@velakit/themeform`. It needs Node.js 22.18 or later. Install the package first: `npx` looks for a different one otherwise.

```sh
npm install --save-dev @velakit/themeform
```

## Configuration

`themeform.config.ts` sits next to your `package.json`:

```ts
import { defineDesignSystem } from '@velakit/themeform';

export default defineDesignSystem({
  brand: { primary: '#2563eb' },
  outputs: [{ format: 'shadcn', path: 'src/theme.css', style: 'nova' }],
});
```

It takes every option of [`createDesignSystem`](/reference/api/), plus `outputs`:

| `format`     | Writes                                     | Options                      |
| ------------ | ------------------------------------------ | ---------------------------- |
| `'css'`      | [CSS variables](/reference/css/)           | `prefix`                     |
| `'tailwind'` | Variables and [utilities](/kits/tailwind/) | `prefix`                     |
| `'shadcn'`   | A [shadcn/ui theme](/kits/shadcn/)         | `prefix`, `style`, `primary` |
| `'spartan'`  | A [Spartan theme](/kits/spartan/)          | `prefix`, `style`, `primary` |

Each output has a `path` that ends in `.css`, relative to the configuration file.

Your application can import the same object and pass it to `createDesignSystem`, which ignores `outputs`.

Node.js runs this file directly. When you import your own files into it, include the extension, as in `./colors.ts`, and turn on `allowImportingTsExtensions` in your `tsconfig.json`. If your `package.json` says `"type": "commonjs"`, name the file `themeform.config.mts`.

## `themeform init [color]`

Writes a configuration file. It finds shadcn/ui, Spartan and Tailwind CSS in your project and picks the output for you. It changes nothing else.

```sh
npx themeform init "#2563eb"
```

## `themeform generate`

Writes your files. Commit them, and run it again when you change the configuration or update Themeform.

If a file exists that Themeform did not write, nothing is changed. Pick another path, or add `--force` to replace it.

## `themeform check`

Fails when a generated file is missing, edited or out of date. It never writes. Run it in CI:

```yaml
- run: npx themeform check
```

It also lists color pairs below WCAG AA. Those do not fail the check, because [keeping your exact color](/kits/shadcn/#links-and-your-exact-color) can make them unavoidable. Add `--strict` to fail on them too.

If a formatter rewrites the file, add it to the formatter's ignore list. Prettier's default settings leave it as it is.

## `themeform preview`

Writes one HTML page with every color, in both modes, and prints its address. Add `--open` to open it, or `--out preview.html` to choose where it goes.

## Options

| Option                | Command               | Effect                                                |
| --------------------- | --------------------- | ----------------------------------------------------- |
| `-c, --config <file>` | all except `init`     | Use this configuration file                           |
| `--force`             | `generate`, `preview` | Replace files Themeform did not write                 |
| `--strict`            | `check`               | Fail on contrast problems                             |
| `--open`              | `preview`             | Open the page in your browser                         |
| `--out <file>`        | `preview`             | Where to write the page, relative to where you run it |

## Exit codes

| Code | Meaning                                                                |
| ---- | ---------------------------------------------------------------------- |
| 0    | Success                                                                |
| 1    | `check` found a problem                                                |
| 2    | The command could not run: wrong option, bad configuration, file error |
