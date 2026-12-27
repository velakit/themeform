// Theme foundations (CONTRACT §3): the opaque surfaces everything else is solved against.

import type { Appearance, Mode, SurfaceName } from './types.js';
import { contrast, luminance, toHex, toOklch } from './color.js';

export type Surfaces = Readonly<Record<SurfaceName, string>>;

/** Surfaces plus the measurements the solver needs. */
export interface Foundation {
  readonly mode: Mode;
  readonly surfaces: Surfaces;
  /** The surface furthest from the text color. Step targets are ratios against this one. */
  readonly base: string;
  /** Contrast between `base` and the page, card or overlay closest to the text color. */
  readonly tintFloor: number;
  /** Contrast between `base` and any surface closest to the text color. */
  readonly textFloor: number;
}

/** OKLCH lightness and chroma of each surface. */
type Levels = Readonly<Record<SurfaceName, readonly [l: number, c: number]>>;

// Near white, sRGB has almost no room for color, so a visible tint also needs a lower lightness.
const LEVELS: Readonly<Record<Appearance, Readonly<Record<Mode, Levels>>>> = {
  neutral: {
    light: { canvas: [0.985, 0], raised: [1, 0], overlay: [1, 0], muted: [0.96, 0] },
    dark: { canvas: [0.15, 0], raised: [0.195, 0], overlay: [0.22, 0], muted: [0.255, 0] },
  },
  balanced: {
    light: { canvas: [0.975, 0.008], raised: [1, 0], overlay: [1, 0], muted: [0.95, 0.012] },
    dark: {
      canvas: [0.15, 0.014],
      raised: [0.195, 0.017],
      overlay: [0.22, 0.018],
      muted: [0.255, 0.02],
    },
  },
  expressive: {
    light: {
      canvas: [0.955, 0.025],
      raised: [0.985, 0.01],
      overlay: [0.99, 0.007],
      muted: [0.925, 0.04],
    },
    dark: {
      canvas: [0.19, 0.04],
      raised: [0.24, 0.05],
      overlay: [0.265, 0.052],
      muted: [0.3, 0.055],
    },
  },
};

export const SURFACE_NAMES: readonly SurfaceName[] = ['canvas', 'raised', 'overlay', 'muted'];

/** Surfaces take their hue from `neutral` and are never more colorful than it is. */
export function defaultSurfaces(mode: Mode, appearance: Appearance, neutral: string): Surfaces {
  const source = toOklch(neutral);
  const at = (name: SurfaceName): string => {
    const [l, c] = LEVELS[appearance][mode][name];

    return toHex({ l, c: Math.min(c, source.c), h: source.h });
  };

  return {
    canvas: at('canvas'),
    raised: at('raised'),
    overlay: at('overlay'),
    muted: at('muted'),
  };
}

export function createFoundation(mode: Mode, surfaces: Surfaces): Foundation {
  const all = SURFACE_NAMES.map((name) => surfaces[name]);
  const base = all.reduce((best, next) => {
    const lighter = luminance(next) > luminance(best);

    return lighter === (mode === 'light') ? next : best;
  });
  const distance = (names: readonly SurfaceName[]): number =>
    Math.max(...names.map((name) => contrast(surfaces[name], base)));

  return {
    mode,
    surfaces,
    base,
    tintFloor: distance(['canvas', 'raised', 'overlay']),
    textFloor: distance(SURFACE_NAMES),
  };
}
