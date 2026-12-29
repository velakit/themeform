// A shadcn/ui theme as CSS variables (CONTRACT §8). Only maps tokens; computes no colors.

import type { DesignSystem, Token } from '../domain/types.js';
import { type ShadcnOptions, mapShadcn } from '../domain/kits/shadcn.js';
import { type CssOptions, declare, toCss, tokenVariables, variablePrefix } from './css.js';

/**
 * A complete theme file for a shadcn/ui project on Tailwind CSS 4. Load it after the project's own
 * global styles, inside the same Tailwind build.
 */
export function toShadcn(system: DesignSystem, options: ShadcnOptions & CssOptions = {}): string {
  const start = variablePrefix(options);

  const block = (selector: string, tokens: Record<string, Token>): string =>
    `${selector} {\n${Object.entries(tokens)
      .map(([name, token]) => `  --${name}: ${declare(token, start)};\n`)
      .join('')}}\n`;
  const light = mapShadcn(system, 'light', options);
  const dark = mapShadcn(system, 'dark', options);
  // `--ring`, for example, would then name two different things.
  const clash = tokenVariables(system, start).find((name) => Object.hasOwn(light, name.slice(2)));

  if (clash !== undefined) {
    throw new TypeError(`themeform: this prefix makes ${clash} clash with shadcn; choose another`);
  }

  // Repeated in full, so Tailwind generates the utilities even if the project lost its own map.
  const utilities = Object.keys(light).map((name) => `  --color-${name}: var(--${name});\n`);

  return [
    toCss(system, options),
    block(':root,\n.light', light),
    block('.dark', dark),
    `@theme inline {\n${utilities.join('')}}\n`,
  ].join('\n');
}

/** The same theme as plain values, for example to pass to `checkShadcn`. */
export function shadcnValues(
  system: DesignSystem,
  options: ShadcnOptions = {},
): Record<'light' | 'dark', Record<string, string>> {
  const values = (mode: 'light' | 'dark'): Record<string, string> =>
    Object.fromEntries(
      Object.entries(mapShadcn(system, mode, options)).map(([name, { value }]) => [name, value]),
    );

  return { light: values('light'), dark: values('dark') };
}
