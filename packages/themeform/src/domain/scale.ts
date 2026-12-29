// Scale generation (CONTRACT §4). Each step moves along a path, background -> brand -> ink, until
// its displayed hex reaches a contrast target derived from the theme's own surfaces.

import type { Mode, Scale, Step } from './types.js';
import { contrast, labToLch, lchToLab, luminance, mix, toHex, toOklab, toOklch } from './color.js';
import type { Foundation } from './surfaces.js';

export const STEPS: readonly Step[] = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

/** Distance from the background, 0–10. Light mode counts up from `50`, dark mode down from `950`. */
export type Depth = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export const DEPTH = {
  subtle: 1,
  subtleHover: 2,
  subtleActive: 3,
  soft: 4,
  border: 5,
  text: 7,
  textOnTint: 8,
  strong: 9,
  ink: 10,
} as const satisfies Record<string, Depth>;

export const TEXT_MINIMUM = 4.5;
export const SHAPE_MINIMUM = 3;

// Solve slightly past the minimum so later rounding or color management cannot dip below it.
const MARGIN = 1.02;
const SUBTLE: Readonly<Record<Mode, readonly [number, number, number]>> = {
  light: [1.1, 1.2, 1.35],
  dark: [1.25, 1.4, 1.6],
};
// Light mode goes darker: UI kits fade body text to 60%, and that must still read.
const INK_CONTRAST: Readonly<Record<Mode, number>> = { light: 19, dark: 16 };
// How far text on its own strongest tint sits between plain text and ink. Dark tints need more.
const TINT_TEXT: Readonly<Record<Mode, number>> = { light: 0.2, dark: 0.6 };
// Dark mode goes stronger: UI kits fade the track of a switch to 80%, and it must still show.
const CONTROL: Readonly<Record<Mode, number>> = { light: 1, dark: 1.2 };
const SEARCH_STEPS = 18;
// Seed chroma for a brand that lies on the far side of the background and cannot be mixed toward.
const SEED_CHROMA = 0.1;
const ACHROMATIC = 0.02;

export function stepAt(mode: Mode, depth: Depth): Step {
  return STEPS[mode === 'light' ? depth : 10 - depth] as Step;
}

const INK: Readonly<Record<Mode, string>> = { light: '#000000', dark: '#ffffff' };

/** The contrast each depth must reach against `foundation.base`. */
export function depthTargets(foundation: Foundation): readonly number[] {
  const { mode, base, tintFloor, textFloor } = foundation;
  const [rest, hover, active] = SUBTLE[mode].map((v) => v * tintFloor) as [number, number, number];
  const border = SHAPE_MINIMUM * MARGIN * CONTROL[mode] * textFloor;
  const text = TEXT_MINIMUM * MARGIN * Math.max(textFloor, active);
  const ink = Math.max(text * 1.05, Math.min(INK_CONTRAST[mode], contrast(INK[mode], base) * 0.94));
  const between = (from: number, to: number, amount: number): number =>
    from * (to / from) ** amount;

  return [
    between(1, rest, 0.45),
    rest,
    hover,
    active,
    between(active, border, 0.55),
    border,
    between(border, text, 0.5),
    text,
    between(text, ink, TINT_TEXT[mode]),
    between(text, ink, 0.7),
    ink,
  ];
}

// Yellows darken to olive at a constant hue. Turn them toward amber as they darken, fading the
// effect out at both ends of the range so neighbouring hues stay continuous.
function amberShift(hue: number): number {
  const rise = Math.min(1, Math.max(0, (hue - 65) / 15));
  const fall = Math.min(1, Math.max(0, (125 - hue) / 20));

  return (hue - 58) * Math.min(rise, fall);
}

/** `0` is the background, `1` the brand (or its tinted seed), `2` pure ink. */
function createPath(brand: string, { mode, base }: Foundation): (position: number) => string {
  const background = toOklab(base);
  const color = toOklch(brand);
  const isBetween = mode === 'light' ? color.l < background.l : color.l > background.l;
  const start = isBetween
    ? color
    : {
        l: background.l,
        c: color.c < ACHROMATIC ? color.c : Math.min(color.c, SEED_CHROMA),
        h: color.h,
      };
  const startLab = lchToLab(start);
  const ink = toOklab(INK[mode]);
  const shift = mode === 'light' && start.c > 0.05 ? amberShift(start.h) : 0;

  return (position) => {
    if (position <= 1) {
      return toHex(labToLch(mix(background, startLab, position)));
    }

    const amount = position - 1;

    return toHex({
      l: start.l + (ink.l - start.l) * amount,
      c: start.c * (1 - amount ** 2),
      h: start.h - shift * Math.min(1, amount / 0.55),
    });
  };
}

function solve(path: (position: number) => string, base: string, target: number): string {
  const background = luminance(base) + 0.05;
  const reaches = (hex: string): boolean => {
    const level = luminance(hex) + 0.05;

    return Math.max(level / background, background / level) >= target;
  };
  let low = 0;
  let high = 2;

  for (let i = 0; i < SEARCH_STEPS; i++) {
    const middle = (low + high) / 2;

    if (reaches(path(middle))) {
      high = middle;
    } else {
      low = middle;
    }
  }

  return path(high);
}

export function createScale(brand: string, foundation: Foundation): Scale {
  const path = createPath(brand, foundation);
  const byDepth = depthTargets(foundation).map((target) => solve(path, foundation.base, target));
  const ordered = foundation.mode === 'light' ? byDepth : byDepth.toReversed();

  return Object.fromEntries(STEPS.map((step, i) => [step, ordered[i]])) as Record<Step, string>;
}
