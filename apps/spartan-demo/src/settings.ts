import { type Appearance, createDesignSystem } from '@velakit/themeform';
import {
  type KitCheck,
  type KitThemeValues,
  checkSpartan,
  spartanValues,
  toSpartan,
} from '@velakit/themeform/spartan';
import styles from './styles.css' with { loader: 'text' };

export interface Settings {
  theme: 'themeform' | 'stock';
  color: string;
  appearance: Appearance;
  primary: 'exact' | 'readable';
  style: 'nova' | 'luma';
}

export const INITIAL: Settings = {
  theme: 'themeform',
  color: '#2563eb',
  appearance: 'balanced',
  primary: 'exact',
  style: 'nova',
};

/** One mode of the untouched Spartan theme, read from the project's own global styles. */
function stock(selector: ':root' | ':root.dark'): string {
  const start = styles.indexOf(`${selector} {`);

  return styles.slice(start, styles.indexOf('}', start) + 1);
}

const stockValues = (css: string): Record<string, string> =>
  Object.fromEntries(
    Array.from(css.matchAll(/--([\w-]+): ([^;]+);/g), ([, name = '', value = '']) => [name, value]),
  );

const design = ({ color, appearance }: Settings) =>
  createDesignSystem({ brand: { primary: color }, appearance });

export function themeCss(settings: Settings): string {
  return settings.theme === 'stock'
    ? `${stock(':root')}\n${stock(':root.dark')}`
    : toSpartan(design(settings), settings);
}

/** Failing pairings of the current theme and style, on their worst surface. */
export function failures(settings: Settings): KitCheck[] {
  const values: KitThemeValues =
    settings.theme === 'stock'
      ? { light: stockValues(stock(':root')), dark: stockValues(stock(':root.dark')) }
      : spartanValues(design(settings), settings);
  const worst = new Map<string, KitCheck>();

  for (const check of checkSpartan(values, { style: settings.style })) {
    const key = `${check.mode} ${check.id}`;

    if (!check.passes && check.ratio < (worst.get(key)?.ratio ?? Infinity)) {
      worst.set(key, check);
    }
  }

  return [...worst.values()].toSorted((a, b) => a.ratio / a.minimum - b.ratio / b.minimum);
}
