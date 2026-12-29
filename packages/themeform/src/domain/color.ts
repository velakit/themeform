// Color conversion and WCAG contrast (CONTRACT §2). Every value that leaves this module is an
// opaque 8-bit sRGB hex string, so contrast is always measured on the color that is displayed.

export interface Oklch {
  readonly l: number;
  readonly c: number;
  /** Degrees, 0–360. Meaningless when `c` is near zero. */
  readonly h: number;
}

export interface Oklab {
  readonly l: number;
  readonly a: number;
  readonly b: number;
}

type Rgb = readonly [number, number, number];

const HEX = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;
const GAMUT_EPSILON = 1e-5;
const CHROMA_STEPS = 16;

/** Lower-cased `#rrggbb`, or `undefined` when the input is not an opaque hex color. */
export function normalizeHex(input: unknown): string | undefined {
  if (typeof input !== 'string') {
    return undefined;
  }

  const value = input.trim().toLowerCase();

  if (!HEX.test(value)) {
    return undefined;
  }

  return value.length === 7 ? value : value.replaceAll(/[\da-f]/g, '$&$&');
}

function channels(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);

  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const toLinear = (v: number): number => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

const toEncoded = (v: number): number =>
  v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

function linearToHex(rgb: Rgb): string {
  const bytes = rgb.map((v) => Math.round(clamp(toEncoded(clamp(v, 0, 1)), 0, 1) * 255));

  return `#${bytes.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** WCAG 2.x relative luminance. */
export function luminance(hex: string): number {
  const [r, g, b] = channels(hex);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** WCAG 2.x contrast ratio, unrounded. */
export function contrast(first: string, second: string): number {
  const a = luminance(first) + 0.05;
  const b = luminance(second) + 0.05;

  return a > b ? a / b : b / a;
}

/** sRGB channels from 0 to 1, not rounded, with opacity. */
export type Rgba = readonly [r: number, g: number, b: number, alpha: number];

const HEX_ALPHA = /^#(?:[\da-f]{4}|[\da-f]{8})$/i;
const OKLCH =
  /^oklch\(\s*(none|[\d.]+%?)\s+(none|[\d.]+%?)\s+(none|-?[\d.]+)(?:deg)?\s*(?:\/\s*(none|[\d.]+%?)\s*)?\)$/i;

/** `none` counts as 0, and 100% as `full`. */
function component(text: string, full = 1): number {
  if (text.toLowerCase() === 'none') {
    return 0;
  }

  return text.endsWith('%') ? (Number.parseFloat(text) / 100) * full : Number(text);
}

/** Reads a hex or `oklch()` color. Colors outside sRGB are clipped, as browsers do. */
export function parseColor(input: string): Rgba | undefined {
  const value = input.trim();
  const opaque = normalizeHex(value);

  if (opaque) {
    return [...channels(opaque), 1];
  }

  if (HEX_ALPHA.test(value)) {
    const long = value.length === 9 ? value : value.replaceAll(/[\da-f]/gi, '$&$&');

    return [...channels(long.slice(0, 7)), Number.parseInt(long.slice(7), 16) / 255];
  }

  const [, l, c, h, alpha = '1'] = OKLCH.exec(value) ?? [];

  if (l === undefined || c === undefined || h === undefined) {
    return undefined;
  }

  const lab = lchToLab({ l: component(l), c: component(c, 0.4), h: component(h) });
  const [r, g, b] = oklabToLinear(lab).map((v) => toEncoded(clamp(v, 0, 1))) as unknown as Rgb;
  const rgba: Rgba = [r, g, b, clamp(component(alpha), 0, 1)];

  return rgba.some(Number.isNaN) ? undefined : rgba;
}

/** Source-over compositing in sRGB, as browsers paint. `below` must be opaque. */
export function paint([r, g, b, alpha]: Rgba, below: Rgba): Rgba {
  const over = (top: number, bottom: number): number => top * alpha + bottom * (1 - alpha);

  return [over(r, below[0]), over(g, below[1]), over(b, below[2]), 1];
}

export function rgbaToHex([r, g, b]: Rgba): string {
  const bytes = [r, g, b].map((v) => Math.round(clamp(v, 0, 1) * 255));

  return `#${bytes.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function toOklab(hex: string): Oklab {
  const [r, g, b] = channels(hex).map(toLinear) as unknown as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

function oklabToLinear({ l: lightness, a, b }: Oklab): Rgb {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function labToLch({ l, a, b }: Oklab): Oklch {
  return { l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}

export function lchToLab({ l, c, h }: Oklch): Oklab {
  const angle = (h * Math.PI) / 180;

  return { l, a: c * Math.cos(angle), b: c * Math.sin(angle) };
}

export const toOklch = (hex: string): Oklch => labToLch(toOklab(hex));

const inGamut = (rgb: Rgb): boolean =>
  rgb.every((v) => v >= -GAMUT_EPSILON && v <= 1 + GAMUT_EPSILON);

/** The nearest displayable color at the same lightness and hue: only chroma is reduced. */
export function toHex(color: Oklch): string {
  const l = clamp(color.l, 0, 1);
  const direct = oklabToLinear(lchToLab({ ...color, l }));

  if (inGamut(direct)) {
    return linearToHex(direct);
  }

  let low = 0;
  let high = color.c;

  for (let i = 0; i < CHROMA_STEPS; i++) {
    const c = (low + high) / 2;

    if (inGamut(oklabToLinear(lchToLab({ l, c, h: color.h })))) {
      low = c;
    } else {
      high = c;
    }
  }

  return linearToHex(oklabToLinear(lchToLab({ l, c: low, h: color.h })));
}

export function mix(from: Oklab, to: Oklab, amount: number): Oklab {
  return {
    l: from.l + (to.l - from.l) * amount,
    a: from.a + (to.a - from.a) * amount,
    b: from.b + (to.b - from.b) * amount,
  };
}

/** Shortest angle between two hues, 0–180. */
export function hueDistance(first: number, second: number): number {
  const d = Math.abs(first - second) % 360;

  return d > 180 ? 360 - d : d;
}
