// CONTRACT §9.

import { SHADCN_PAIRINGS } from '../domain/kits/shadcn-pairings.js';
import { type ShadcnStyle, assertShadcnStyle } from '../domain/kits/shadcn.js';
import { type KitCheck, type KitThemeValues, checkPairings } from './check-pairings.js';

/**
 * Measures every text and control pairing shadcn/ui components render, translucent layers and hover
 * states included. Without `style`, all current styles are checked together.
 */
export function checkShadcn(
  theme: KitThemeValues,
  { style }: { readonly style?: ShadcnStyle } = {},
): KitCheck[] {
  assertShadcnStyle(style);

  return checkPairings(SHADCN_PAIRINGS, theme, (names) =>
    // `current` stands for every style but new-york.
    style === undefined
      ? names.some((name) => name !== 'new-york')
      : names.includes(style) || (style !== 'new-york' && names.includes('current')),
  );
}
