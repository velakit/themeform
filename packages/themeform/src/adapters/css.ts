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

function serialize(system: DesignSystem, mode: Mode, start: string): string {
  const theme: Theme = system[mode];
  const lines: string[] = [`color-scheme: ${mode};`];
  const name = (path: string): string => `${start}${path.split('.').map(kebab).join('-')}`;
  const put = (path: string, { value, ref }: Token): void => {
    lines.push(`${name(path)}: ${ref === undefined ? value : `var(${name(ref)})`};`);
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

  return `${SELECTOR[mode]} {\n${lines.map((line) => `  ${line}\n`).join('')}}\n`;
}

/**
 * Serializes both modes. Each block declares every token, so a `.dark` or `.light` element nested
 * anywhere resolves its own references instead of inheriting its ancestor's.
 */
export function toCss(system: DesignSystem, options: CssOptions = {}): string {
  const prefix = options.prefix ?? 'tf';

  if (prefix !== '' && !PREFIX.test(prefix)) {
    throw new TypeError('themeform: prefix must be lower-case letters, digits and hyphens');
  }

  const start = prefix === '' ? '--' : `--${prefix}-`;

  return `${serialize(system, 'light', start)}\n${serialize(system, 'dark', start)}`;
}
