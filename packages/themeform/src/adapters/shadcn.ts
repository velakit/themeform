// A shadcn/ui theme as CSS variables (CONTRACT §8).

import type { DesignSystem, Mode } from '../domain/types.js';
import { type ShadcnOptions, mapShadcn } from '../domain/kits/shadcn.js';
import type { CssOptions } from './css.js';
import { kitValues, toKitCss } from './kit.js';

/**
 * A complete theme file for a shadcn/ui project on Tailwind CSS 4. Load it after the project's own
 * global styles, inside the same Tailwind build.
 */
export const toShadcn = (system: DesignSystem, options: ShadcnOptions & CssOptions = {}): string =>
  toKitCss(system, (mode) => mapShadcn(system, mode, options), {
    ...options,
    darkSelector: '.dark',
  });

/** The same theme as plain values, for example to pass to `checkShadcn`. */
export const shadcnValues = (
  system: DesignSystem,
  options: ShadcnOptions = {},
): Record<Mode, Record<string, string>> => kitValues((mode) => mapShadcn(system, mode, options));
