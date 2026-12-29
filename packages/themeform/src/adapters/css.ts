// Plain CSS custom properties (CONTRACT §7).

import type { DesignSystem, Mode, Theme, Token } from '../domain/types.js';
import { STEPS } from '../domain/scale.js';

export interface CssOptions {
  /** Prepended to every custom property. Default `tf`; an empty string removes it. */
  readonly prefix?: string;
}

const SELECTOR: Readonly<Record<Mode, string>> = { light: ':root,\n.light', dark: '.dark' };
const PREFIX = /^[a-z][a-z\d-]*$/;

const kebab = (name: string): string => name.replaceAll(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** What every custom property name starts with, `--` included. */
export function variablePrefix({ prefix = 'tf' }: CssOptions): string {
  if (prefix !== '' && !PREFIX.test(prefix)) {
    throw new TypeError('themeform: prefix must be lower-case letters, digits and hyphens');
  }

  return prefix === '' ? '--' : `--${prefix}-`;
}

const variable = (path: string, start: string): string =>
  `${start}${path.split('.').map(kebab).join('-')}`;

/** The declared value of a token: a reference when it points at another variable. */
export const declare = ({ value, ref }: Token, start: string): string =>
  ref === undefined ? value : `var(${variable(ref, start)})`;

/** Every token of one mode by its path, in output order. */
function listTokens(system: DesignSystem, mode: Mode): (readonly [path: string, token: Token])[] {
  const theme: Theme = system[mode];
  const tokens: (readonly [string, Token])[] = [];
  const put = (path: string, token: Token): void => {
    tokens.push([path, token]);
  };

  for (const [family, { scale }] of Object.entries(theme.families)) {
    put(`${family}.source`, { value: system.source[family] as string });

    for (const step of STEPS) {
      put(`${family}.${step}`, { value: scale[step] });
    }
  }

  for (const group of ['surface', 'content', 'border'] as const) {
    for (const [key, token] of Object.entries(theme[group])) {
      put(`${group}.${key}`, token);
    }
  }

  put('ring', theme.ring);

  for (const [family, { roles, outline }] of Object.entries(theme.families)) {
    for (const [role, token] of Object.entries(roles)) {
      put(`${family}.${role}`, token);
    }

    // Always declared, so one border rule works for every brand.
    put(`${family}.outline`, outline ?? { value: 'transparent' });
  }

  return tokens;
}

export const tokenVariables = (system: DesignSystem, start: string): string[] =>
  listTokens(system, 'light').map(([path]) => variable(path, start));

function serialize(system: DesignSystem, mode: Mode, start: string): string {
  const names = tokenVariables(system, start);
  const repeated = names.find((name, i) => names.indexOf(name) !== i);

  if (repeated !== undefined) {
    // A color named `primary-on` and the role `primary.on-solid`, for example.
    throw new TypeError(`themeform: two tokens would be named ${repeated}; rename that color`);
  }

  const lines = listTokens(system, mode).map(
    ([path, token]) => `  ${variable(path, start)}: ${declare(token, start)};\n`,
  );

  return `${SELECTOR[mode]} {\n  color-scheme: ${mode};\n${lines.join('')}}\n`;
}

/**
 * Serializes both modes. Each block declares every token, so a `.dark` or `.light` element nested
 * anywhere resolves its own references instead of inheriting its ancestor's.
 */
export function toCss(system: DesignSystem, options: CssOptions = {}): string {
  const start = variablePrefix(options);

  return `${serialize(system, 'light', start)}\n${serialize(system, 'dark', start)}`;
}

/**
 * The same CSS plus a Tailwind CSS 4 theme, so every token has utilities: `bg-primary-solid`,
 * `text-content-muted`, `border-danger-300`.
 */
export function toTailwind(system: DesignSystem, options: CssOptions = {}): string {
  const start = variablePrefix(options);
  const lines = listTokens(system, 'light').map(
    ([path]) => `  ${variable(path, '--color-')}: var(${variable(path, start)});\n`,
  );

  return `${toCss(system, options)}\n@theme inline {\n${lines.join('')}}\n`;
}
