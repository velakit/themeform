// Configuration parsing (CONTRACT §1). Invalid configuration throws a TypeError before any work.

import type { Appearance, Mode, SurfaceName } from '../domain/types.js';
import { contrast, normalizeHex, toHex, toOklch } from '../domain/color.js';
import type { FamilyInput } from '../domain/family.js';
import { depthTargets } from '../domain/scale.js';
import {
  type Foundation,
  SURFACE_NAMES,
  createFoundation,
  defaultSurfaces,
} from '../domain/surfaces.js';

/** A hex color, or a hex color with an explicit label for text on top of it. */
export type ColorInput = string | { readonly color: string; readonly onSolid?: string };

export interface BrandColors {
  readonly primary: ColorInput;
  readonly secondary?: ColorInput;
  readonly accent?: ColorInput;
  /** Hue and chroma for surfaces, borders and text. Derived from `primary` when absent. */
  readonly neutral?: ColorInput;
  readonly success?: ColorInput;
  readonly warning?: ColorInput;
  readonly danger?: ColorInput;
  readonly info?: ColorInput;
}

export interface DesignSystemConfig {
  readonly brand: BrandColors;
  /** Additional named colors. Each one becomes a full family. */
  readonly colors?: Readonly<Record<string, ColorInput>>;
  /** Default `balanced`. */
  readonly appearance?: Appearance;
  /** Exact surfaces, for an application that already has its own backgrounds. */
  readonly surfaces?: Readonly<
    Partial<Record<Mode, Readonly<Partial<Record<SurfaceName, string>>>>>
  >;
}

export interface ResolvedConfig {
  readonly families: readonly FamilyInput[];
  readonly foundations: Readonly<Record<Mode, Foundation>>;
}

const BRAND_NAMES = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
] as const;
const STATUS_DEFAULTS = {
  success: toHex({ l: 0.52, c: 0.13, h: 152 }),
  warning: toHex({ l: 0.8, c: 0.155, h: 78 }),
  danger: toHex({ l: 0.55, c: 0.2, h: 26 }),
  info: toHex({ l: 0.52, c: 0.14, h: 245 }),
} as const;
const APPEARANCES: readonly unknown[] = ['neutral', 'balanced', 'expressive'];
const NEUTRAL_CHROMA: Readonly<Record<Appearance, number>> = {
  neutral: 0,
  balanced: 0.02,
  expressive: 0.055,
};
const MODES: readonly Mode[] = ['light', 'dark'];
const NAME = /^[a-z][a-z\d]*(?:-[a-z\d]+)*$/;
// Names the CSS output already uses for tokens that are not families.
const RESERVED = new Set(['surface', 'content', 'border', 'ring']);

function fail(message: string): never {
  throw new TypeError(`themeform: ${message}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function rejectUnknown(
  value: Record<string, unknown>,
  known: readonly string[],
  path: string,
): void {
  const unknown = Object.keys(value).find((key) => !known.includes(key));

  if (unknown !== undefined) {
    fail(`unknown option ${path}${unknown}; expected one of ${known.join(', ')}`);
  }
}

function parseHex(value: unknown, path: string): string {
  return normalizeHex(value) ?? fail(`${path} must be an opaque hex color such as '#6366f1'`);
}

function parseColor(value: unknown, name: string, path: string): FamilyInput {
  if (!isRecord(value)) {
    return { name, source: parseHex(value, path) };
  }

  rejectUnknown(value, ['color', 'onSolid'], `${path}.`);

  return {
    name,
    source: parseHex(value.color, `${path}.color`),
    ...(value.onSolid !== undefined && { onSolid: parseHex(value.onSolid, `${path}.onSolid`) }),
  };
}

function parseBrand(value: unknown, appearance: Appearance): FamilyInput[] {
  if (!isRecord(value)) {
    fail('brand must be an object with a primary color');
  }

  rejectUnknown(value, BRAND_NAMES, 'brand.');

  const primary = parseColor(value.primary, 'primary', 'brand.primary');

  return BRAND_NAMES.flatMap((name): FamilyInput[] => {
    if (name === 'primary') {
      return [primary];
    }

    if (value[name] !== undefined) {
      const input = parseColor(value[name], name, `brand.${name}`);

      return [name === 'neutral' ? { ...input, adaptiveSolid: true } : input];
    }

    if (name === 'neutral') {
      const { c, h } = toOklch(primary.source);
      const source = toHex({ l: 0.55, c: Math.min(c, NEUTRAL_CHROMA[appearance]), h });

      return [{ name, source, adaptiveSolid: true }];
    }

    // Secondary and accent are brand decisions, so they are never invented.
    return name in STATUS_DEFAULTS
      ? [{ name, source: STATUS_DEFAULTS[name as keyof typeof STATUS_DEFAULTS] }]
      : [];
  });
}

function parseColors(value: unknown): FamilyInput[] {
  if (value === undefined) {
    return [];
  }

  if (!isRecord(value)) {
    fail('colors must be an object of named colors');
  }

  return Object.entries(value).map(([name, color]) => {
    if (!NAME.test(name)) {
      fail(`colors.${name} must be lower-case kebab-case`);
    }

    if (RESERVED.has(name) || (BRAND_NAMES as readonly string[]).includes(name)) {
      fail(`colors.${name} is a reserved name`);
    }

    return parseColor(color, name, `colors.${name}`);
  });
}

function parseFoundation(
  value: unknown,
  mode: Mode,
  appearance: Appearance,
  neutral: string,
): Foundation {
  const defaults = defaultSurfaces(mode, appearance, neutral);

  if (value === undefined) {
    return createFoundation(mode, defaults);
  }

  if (!isRecord(value)) {
    fail(`surfaces.${mode} must be an object`);
  }

  rejectUnknown(value, SURFACE_NAMES, `surfaces.${mode}.`);

  const pick = (name: SurfaceName): string =>
    value[name] === undefined ? defaults[name] : parseHex(value[name], `surfaces.${mode}.${name}`);
  const foundation = createFoundation(mode, {
    canvas: pick('canvas'),
    raised: pick('raised'),
    overlay: pick('overlay'),
    muted: pick('muted'),
  });
  const ink = mode === 'light' ? '#000000' : '#ffffff';

  if (contrast(ink, foundation.base) < Math.max(...depthTargets(foundation))) {
    fail(`surfaces.${mode} are too close to mid-gray, or too far apart, for readable text`);
  }

  return foundation;
}

export function resolveConfig(config: unknown): ResolvedConfig {
  if (!isRecord(config)) {
    fail('config must be an object');
  }

  // `outputs` belongs to the command line. Allowed, so one file can serve both.
  rejectUnknown(config, ['brand', 'colors', 'appearance', 'surfaces', 'outputs'], '');

  const appearance = (config.appearance ?? 'balanced') as Appearance;

  if (!APPEARANCES.includes(appearance)) {
    fail("appearance must be 'neutral', 'balanced' or 'expressive'");
  }

  const brand = parseBrand(config.brand, appearance);
  const neutral = brand.find(({ name }) => name === 'neutral') as FamilyInput;
  const surfaces = config.surfaces ?? {};

  if (!isRecord(surfaces)) {
    fail('surfaces must be an object');
  }

  rejectUnknown(surfaces, MODES, 'surfaces.');

  return {
    families: [...brand, ...parseColors(config.colors)],
    foundations: {
      light: parseFoundation(surfaces.light, 'light', appearance, neutral.source),
      dark: parseFoundation(surfaces.dark, 'dark', appearance, neutral.source),
    },
  };
}
