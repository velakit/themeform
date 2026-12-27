// The engine: configuration in, a fully resolved and measured design system out.

import type { ContrastPair, DesignSystem, Family, Issue, Theme, Token } from '../domain/types.js';
import { hueDistance, toOklch } from '../domain/color.js';
import { measureTheme } from '../domain/contrast.js';
import { type FamilyInput, createFamily } from '../domain/family.js';
import { DEPTH, type Depth, stepAt } from '../domain/scale.js';
import type { Foundation } from '../domain/surfaces.js';
import { type DesignSystemConfig, resolveConfig } from './config.js';

// Below this hue distance a chromatic primary and danger read as the same color.
const DANGER_HUE_DISTANCE = 28;
const CHROMATIC = 0.08;

function createTheme(inputs: readonly FamilyInput[], foundation: Foundation): Theme {
  const { mode, surfaces } = foundation;
  const families: Record<string, Family> = Object.fromEntries(
    inputs.map((input) => [input.name, createFamily(input, foundation)]),
  );
  const { primary, neutral } = families as { primary: Family; neutral: Family };
  const gray = (depth: Depth): Token => {
    const step = stepAt(mode, depth);

    return { value: neutral.scale[step], ref: `neutral.${step}` };
  };

  return {
    surface: {
      canvas: { value: surfaces.canvas },
      raised: { value: surfaces.raised },
      overlay: { value: surfaces.overlay },
      muted: { value: surfaces.muted },
    },
    content: { default: gray(DEPTH.ink), muted: gray(DEPTH.text) },
    border: { default: gray(DEPTH.subtleActive), control: gray(DEPTH.border) },
    ring: primary.roles.border,
    families,
  };
}

function contrastIssue(pair: ContrastPair): Issue {
  // Floor, so a failing ratio never prints as the minimum it missed.
  const ratio = (Math.floor(pair.ratio * 100) / 100).toFixed(2);

  return {
    code: 'CONTRAST_BELOW_MINIMUM',
    severity: 'error',
    message: `${pair.mode}: ${pair.foreground} on ${pair.background} is ${ratio}:1, below ${pair.minimum}:1`,
    pair,
  };
}

function dangerIssue(source: Readonly<Record<string, string>>): Issue[] {
  const primary = toOklch(source.primary as string);
  const danger = toOklch(source.danger as string);

  if (primary.c < CHROMATIC || hueDistance(primary.h, danger.h) >= DANGER_HUE_DISTANCE) {
    return [];
  }

  return [
    {
      code: 'DANGER_RESEMBLES_PRIMARY',
      severity: 'warning',
      message:
        'primary and danger have similar hues; distinguish destructive actions with a label or icon',
    },
  ];
}

/**
 * Generates light and dark themes from brand colors. Pure and synchronous: the same config always
 * gives the same output. Throws a `TypeError` for invalid configuration.
 */
export function createDesignSystem(config: DesignSystemConfig): DesignSystem {
  const { families, foundations } = resolveConfig(config);
  const source = Object.fromEntries(families.map((family) => [family.name, family.source]));
  const light = createTheme(families, foundations.light);
  const dark = createTheme(families, foundations.dark);
  const contrast = [...measureTheme('light', light), ...measureTheme('dark', dark)];

  return {
    source,
    light,
    dark,
    contrast,
    issues: [...contrast.filter((pair) => !pair.passes).map(contrastIssue), ...dangerIssue(source)],
  };
}
