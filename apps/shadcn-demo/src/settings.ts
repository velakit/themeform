import { type Appearance, createDesignSystem } from '@velakit/themeform';
import {
  type ShadcnCheck,
  type ShadcnThemeValues,
  checkShadcn,
  shadcnValues,
  toShadcn,
} from '@velakit/themeform/shadcn';
import globals from './globals.css?raw';

export interface Settings {
  theme: 'themeform' | 'stock';
  color: string;
  appearance: Appearance;
  primary: 'exact' | 'readable';
  style: 'nova' | 'rhea';
}

export const INITIAL: Settings = {
  theme: 'themeform',
  color: '#2563eb',
  appearance: 'balanced',
  primary: 'exact',
  style: 'nova',
};

/** One mode of the untouched shadcn theme, read from the project's own global styles. */
function stock(selector: ':root' | '.dark'): string {
  const start = globals.indexOf(`${selector} {`);

  return globals.slice(start, globals.indexOf('}', start) + 1);
}

const stockValues = (css: string): Record<string, string> =>
  Object.fromEntries(
    Array.from(css.matchAll(/--([\w-]+): ([^;]+);/g), ([, name = '', value = '']) => [name, value]),
  );

const design = ({ color, appearance }: Settings) =>
  createDesignSystem({ brand: { primary: color }, appearance });

export function themeCss(settings: Settings): string {
  return settings.theme === 'stock'
    ? `${stock(':root')}\n${stock('.dark')}`
    : toShadcn(design(settings), settings);
}

/** Failing pairings of the current theme and style, on their worst surface. */
export function failures(settings: Settings): ShadcnCheck[] {
  const values: ShadcnThemeValues =
    settings.theme === 'stock'
      ? { light: stockValues(stock(':root')), dark: stockValues(stock('.dark')) }
      : shadcnValues(design(settings), settings);
  const worst = new Map<string, ShadcnCheck>();

  for (const check of checkShadcn(values, { style: settings.style })) {
    const key = `${check.mode} ${check.id}`;

    if (!check.passes && check.ratio < (worst.get(key)?.ratio ?? Infinity)) {
      worst.set(key, check);
    }
  }

  return [...worst.values()].toSorted((a, b) => a.ratio / a.minimum - b.ratio / b.minimum);
}
