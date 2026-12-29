// A Spartan theme as CSS variables (CONTRACT §11).

import type { DesignSystem, Mode } from '../domain/types.js';
import { type SpartanOptions, mapSpartan } from '../domain/kits/spartan.js';
import type { CssOptions } from './css.js';
import { kitValues, toKitCss } from './kit.js';

// Spartan's generator writes `:root.dark`, which is stronger than `.dark` wherever it is loaded.
const DARK = '.dark,\n:root.dark';

/**
 * A complete theme file for a Spartan project on Tailwind CSS 4. Load it after the project's own
 * global styles, inside the same Tailwind build.
 */
export const toSpartan = (
  system: DesignSystem,
  options: SpartanOptions & CssOptions = {},
): string =>
  toKitCss(system, (mode) => mapSpartan(system, mode, options), { ...options, darkSelector: DARK });

/** The same theme as plain values, for example to pass to `checkSpartan`. */
export const spartanValues = (
  system: DesignSystem,
  options: SpartanOptions = {},
): Record<Mode, Record<string, string>> => kitValues((mode) => mapSpartan(system, mode, options));
