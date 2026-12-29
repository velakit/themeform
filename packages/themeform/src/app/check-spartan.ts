// CONTRACT §11.

import { SPARTAN_PAIRINGS } from '../domain/kits/spartan-pairings.js';
import { type SpartanStyle, assertSpartanStyle } from '../domain/kits/spartan.js';
import { type KitCheck, type KitThemeValues, checkPairings } from './check-pairings.js';

/**
 * Measures every text and control pairing Spartan components render, translucent layers and hover
 * states included. Without `style`, all styles are checked together.
 */
export function checkSpartan(
  theme: KitThemeValues,
  { style }: { readonly style?: SpartanStyle } = {},
): KitCheck[] {
  assertSpartanStyle(style);

  return checkPairings(
    SPARTAN_PAIRINGS,
    theme,
    (names) => style === undefined || names.includes('all') || names.includes(style),
  );
}
