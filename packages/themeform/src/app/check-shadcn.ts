// Measures any shadcn/ui theme against the pairings its components render (CONTRACT §9).

import type { Mode } from '../domain/types.js';
import { type Rgba, contrast, paint, parseColor, rgbaToHex } from '../domain/color.js';
import { SHADCN_PAIRINGS } from '../domain/kits/shadcn-pairings.js';
import { type ShadcnStyle, assertStyle } from '../domain/kits/shadcn.js';
import { SHAPE_MINIMUM, TEXT_MINIMUM } from '../domain/scale.js';

/** Variable names without `--`, and their hex or `oklch()` values. */
export type ShadcnThemeValues = Readonly<Record<Mode, Readonly<Record<string, string>>>>;

export interface ShadcnCheck {
  /** Component, variant and state, for example `button.destructive.hover`. */
  readonly id: string;
  readonly kind: 'text' | 'shape';
  readonly mode: Mode;
  /** In Tailwind notation, for example `destructive/20`. */
  readonly foreground: string;
  /** For example `destructive/20 on card`. */
  readonly background: string;
  readonly ratio: number;
  readonly minimum: number;
  readonly passes: boolean;
  /**
   * The component fades this color itself, and at full opacity it would pass. The theme's color is
   * sound; only a stronger one, felt everywhere else it is used, could make up for the fading.
   */
  readonly faded: boolean;
}

const MODES = ['light', 'dark'] as const;
const WHITE: Rgba = [1, 1, 1, 1];

const words = (text: string): string[] => (text === '' ? [] : text.split(' '));

function appliesTo(styles: string, style: ShadcnStyle | undefined): boolean {
  const names = words(styles);

  return style === undefined
    ? names.some((name) => name !== 'new-york')
    : names.includes(style) || (style !== 'new-york' && names.includes('current'));
}

function createReader(theme: ShadcnThemeValues, mode: Mode): (reference: string) => Rgba {
  const cache = new Map<string, Rgba>([['white', WHITE]]);

  return (reference) => {
    const [name = '', opacity = '100'] = reference.split('/');
    let color = cache.get(name);

    if (!color) {
      const value = theme[mode]?.[name];

      if (typeof value !== 'string') {
        throw new TypeError(`themeform: the ${mode} theme has no --${name}`);
      }

      color = parseColor(value);

      if (!color) {
        throw new TypeError(
          `themeform: ${mode} --${name} must be a hex or oklch() color, not '${value}'`,
        );
      }

      cache.set(name, color);
    }

    return [color[0], color[1], color[2], (color[3] * Number(opacity)) / 100];
  };
}

/**
 * Measures every text and control pairing shadcn/ui components render, translucent layers and hover
 * states included. Without `style`, all current styles are checked together.
 */
export function checkShadcn(
  theme: ShadcnThemeValues,
  options: { readonly style?: ShadcnStyle } = {},
): ShadcnCheck[] {
  const { style } = options;

  assertStyle(style);

  const readers = { light: createReader(theme, 'light'), dark: createReader(theme, 'dark') };

  return SHADCN_PAIRINGS.flatMap((row) => {
    const [id, kind, modes, foreground, layers, surfaces, styles, under = ''] = row;

    if (!appliesTo(styles, style)) {
      return [];
    }

    const minimum = kind === 'text' ? TEXT_MINIMUM : SHAPE_MINIMUM;
    const [color = ''] = foreground.split('/');

    return MODES.filter((mode) => modes === 'both' || modes === mode).flatMap((mode) => {
      const read = readers[mode];
      const stack = (names: string, base: Rgba): Rgba =>
        words(names).reduce((below, name) => paint(read(name), below), base);

      return (surfaces === '' ? [undefined] : words(surfaces)).map((surface): ShadcnCheck => {
        const base = surface === undefined ? WHITE : paint(read(surface), WHITE);
        const behind = stack(layers, base);
        const measure = (reference: string): number =>
          contrast(rgbaToHex(paint(read(reference), stack(under, behind))), rgbaToHex(behind));
        const ratio = measure(foreground);
        const passes = ratio >= minimum;
        const painted = words(layers).toReversed().join(' on ');

        return {
          id,
          kind,
          mode,
          foreground,
          background: [painted, surface].filter(Boolean).join(' on '),
          ratio,
          minimum,
          passes,
          faded: !passes && color !== foreground && measure(color) >= minimum,
        };
      });
    });
  });
}
