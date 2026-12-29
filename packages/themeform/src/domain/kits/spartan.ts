// Spartan uses shadcn/ui's variables with the same meanings (CONTRACT §11).

import type { DesignSystem, Mode, Token } from '../types.js';
import { type ShadcnOptions, assertStyle, mapShadcn } from './shadcn.js';

/** The styles the Spartan CLI offers. */
export const SPARTAN_STYLES = ['nova', 'vega', 'lyra', 'maia', 'mira', 'luma'] as const;

export type SpartanStyle = (typeof SPARTAN_STYLES)[number];

export interface SpartanOptions extends Pick<ShadcnOptions, 'primary'> {
  /** The style in your `components.json`. `luma` uses `--input` differently from the others. */
  readonly style?: SpartanStyle;
}

export const assertSpartanStyle = (style: unknown): void => assertStyle(style, SPARTAN_STYLES);

export function mapSpartan(
  system: DesignSystem,
  mode: Mode,
  options: SpartanOptions = {},
): Record<string, Token> {
  assertSpartanStyle(options.style);

  return mapShadcn(system, mode, options);
}
