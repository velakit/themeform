// Chooses a starting configuration from what the project already has (CONTRACT §10).

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import type { OutputConfig } from '../app/project-config.js';
import { normalizeHex } from '../domain/color.js';
import { SHADCN_STYLES, type ShadcnStyle } from '../domain/kits/shadcn.js';
import { SPARTAN_STYLES } from '../domain/kits/spartan.js';
import { CliError, reason } from './errors.js';
import { CONFIG_NAMES } from './load-config.js';

const EXAMPLE = '#2563eb';
const DOCS = 'https://velakit.github.io/themeform';

const NO_STYLE =
  'components.json names no style that Themeform knows. Add `style` to the output, or checks cover every style at once.\n';

type Json = Record<string, unknown>;

const record = (value: unknown): Json =>
  typeof value === 'object' && value !== null ? (value as Json) : {};

function readJson(path: string): Json | undefined {
  if (!existsSync(path)) {
    return undefined;
  }

  try {
    return record(JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, '')));
  } catch (error) {
    throw new CliError(`cannot read ${path}: ${reason(error)}`);
  }
}

/** `base-nova` and `radix-nova` are `nova`; `default` is an older name for `new-york`. */
function parseStyle(value: unknown): ShadcnStyle | undefined {
  const name = String(value).replace(/^(?:base|radix|aria|sdk)-/, '');
  const known = SHADCN_STYLES.find((style) => style === name);

  return known ?? (/^(?:new-york(?:-v4)?|default)$/.test(name) ? 'new-york' : undefined);
}

interface Start {
  readonly output: OutputConfig;
  readonly next: string;
}

function chooseOutput(cwd: string, manifest: Json): Start {
  const components = readJson(join(cwd, 'components.json'));
  const fallback = existsSync(join(cwd, 'src')) ? 'src/theme.css' : 'theme.css';
  const packages = { ...record(manifest.dependencies), ...record(manifest.devDependencies) };
  const tailwind = String(packages.tailwindcss ?? '');
  const hasOldTailwind = /^\D*[1-3](?:\.|$)/.test(tailwind);

  // Spartan has a components.json too, with different contents.
  if (('@spartan-ng/brain' in packages || '@spartan-ng/cli' in packages) && !hasOldTailwind) {
    // The Spartan CLI reads a missing style as vega.
    const named = components && (components.style ?? 'vega');
    const style = SPARTAN_STYLES.find((name) => name === named);

    return {
      output: { format: 'spartan', path: fallback, ...(style && { style }) },
      next: `${style ? '' : NO_STYLE}Load ${fallback} after your global styles: ${DOCS}/kits/spartan/`,
    };
  }

  if (components && !hasOldTailwind) {
    const css = record(components.tailwind).css;
    const globals =
      typeof css === 'string' && css !== ''
        ? css.replaceAll('\\', '/').replace(/^\.\//, '')
        : undefined;
    const style = parseStyle(components.style);
    const path = globals ? posix.join(posix.dirname(globals), 'theme.css') : fallback;

    return {
      output: { format: 'shadcn', path, ...(style && { style }) },
      next: `${style ? '' : NO_STYLE}Load ${path} after ${globals ?? 'your global styles'}: ${DOCS}/kits/shadcn/`,
    };
  }

  if (tailwind !== '' && !hasOldTailwind) {
    return {
      output: { format: 'tailwind', path: fallback },
      next: `Import ${fallback} after "tailwindcss": ${DOCS}/kits/tailwind/`,
    };
  }

  return {
    output: { format: 'css', path: fallback },
    next: `${hasOldTailwind ? 'Tailwind CSS 3 is not supported, so this writes plain CSS variables.\n' : ''}Load ${fallback} in your application: ${DOCS}/reference/css/`,
  };
}

export interface InitResult {
  readonly path: string;
  readonly next: string;
}

export function init(cwd: string, color: string | undefined): InitResult {
  const existing = CONFIG_NAMES.find((name) => existsSync(join(cwd, name)));

  if (existing !== undefined) {
    throw new CliError(`${existing} already exists`);
  }

  const primary = normalizeHex(color?.replace(/^(?!#)/, '#') ?? EXAMPLE);

  if (primary === undefined) {
    throw new CliError(`'${color}' is not a hex color such as "${EXAMPLE}"`);
  }

  const manifest = readJson(join(cwd, 'package.json')) ?? {};
  const { output, next } = chooseOutput(cwd, manifest);
  // Node reads .ts files as CommonJS unless the package says otherwise. .mts always works.
  const path = join(cwd, `themeform.config.${manifest.type === 'module' ? 'ts' : 'mts'}`);
  const fields = Object.entries(output)
    .map(([key, value]) => `${key}: '${String(value).replaceAll(/[\\']/g, '\\$&')}'`)
    .join(', ');

  try {
    writeFileSync(
      path,
      `import { defineDesignSystem } from '@velakit/themeform';

export default defineDesignSystem({
  brand: { primary: '${primary}' },
  outputs: [{ ${fields} }],
});
`,
      { flag: 'wx' },
    );
  } catch (error) {
    throw new CliError(`cannot write ${path}: ${reason(error)}`);
  }

  return { path, next };
}
