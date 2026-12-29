// Serializes the variables of a UI kit next to Themeform's own. Only maps tokens; computes no colors.

import type { DesignSystem, Mode, Token } from '../domain/types.js';
import { type CssOptions, declare, toCss, tokenVariables, variablePrefix } from './css.js';

type KitMap = (mode: Mode) => Record<string, Token>;

/** The kit's variables in both modes, and a Tailwind CSS 4 color utility for each. */
export function toKitCss(
  system: DesignSystem,
  map: KitMap,
  { darkSelector, ...options }: CssOptions & { readonly darkSelector: string },
): string {
  const start = variablePrefix(options);

  const block = (selector: string, tokens: Record<string, Token>): string =>
    `${selector} {\n${Object.entries(tokens)
      .map(([name, token]) => `  --${name}: ${declare(token, start)};\n`)
      .join('')}}\n`;
  const light = map('light');
  const dark = map('dark');
  // `--ring`, for example, would then name two different things.
  const clash = tokenVariables(system, start).find((name) => Object.hasOwn(light, name.slice(2)));

  if (clash !== undefined) {
    throw new TypeError(
      `themeform: this prefix makes ${clash} clash with the UI kit; choose another`,
    );
  }

  // Repeated in full, so Tailwind generates the utilities even if the project lost its own map.
  const utilities = Object.keys(light).map((name) => `  --color-${name}: var(--${name});\n`);

  return [
    toCss(system, options),
    block(':root,\n.light', light),
    block(darkSelector, dark),
    `@theme inline {\n${utilities.join('')}}\n`,
  ].join('\n');
}

/** The same variables as plain values. */
export function kitValues(map: KitMap): Record<Mode, Record<string, string>> {
  const values = (mode: Mode): Record<string, string> =>
    Object.fromEntries(Object.entries(map(mode)).map(([name, { value }]) => [name, value]));

  return { light: values('light'), dark: values('dark') };
}
