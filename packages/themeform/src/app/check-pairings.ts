// Measures any theme against the pairings a UI kit's components render (CONTRACT §9).

import type { Mode } from '../domain/types.js';
import type { PairingRow } from '../domain/kits/pairings.js';
import { type Rgba, contrast, paint, parseColor, rgbaToHex } from '../domain/color.js';
import { SHAPE_MINIMUM, TEXT_MINIMUM } from '../domain/scale.js';

/** Variable names without `--`, and their hex or `oklch()` values. */
export type KitThemeValues = Readonly<Record<Mode, Readonly<Record<string, string>>>>;

export interface KitCheck {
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

function createReader(theme: KitThemeValues, mode: Mode): (reference: string) => Rgba {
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

/** Measures every row whose styles `appliesTo` accepts, translucent layers included. */
export function checkPairings(
  rows: readonly PairingRow[],
  theme: KitThemeValues,
  appliesTo: (styles: readonly string[]) => boolean,
): KitCheck[] {
  const readers = { light: createReader(theme, 'light'), dark: createReader(theme, 'dark') };

  return rows.flatMap((row) => {
    const [id, kind, modes, foreground, layers, surfaces, styles, under = ''] = row;

    if (!appliesTo(words(styles))) {
      return [];
    }

    const minimum = kind === 'text' ? TEXT_MINIMUM : SHAPE_MINIMUM;
    const [color = ''] = foreground.split('/');

    return MODES.filter((mode) => modes === 'both' || modes === mode).flatMap((mode) => {
      const read = readers[mode];
      const stack = (names: string, base: Rgba): Rgba =>
        words(names).reduce((below, name) => paint(read(name), below), base);

      return (surfaces === '' ? [undefined] : words(surfaces)).map((surface): KitCheck => {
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
