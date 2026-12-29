import { describe, expect, it } from 'bun:test';
import { type Appearance, createDesignSystem } from '../src/index.js';
import { shadcnValues } from '../src/shadcn.js';
import {
  type KitCheck,
  type SpartanOptions,
  type SpartanStyle,
  checkSpartan,
  spartanValues,
  toSpartan,
} from '../src/spartan.js';
import { SHADCN_PAIRINGS } from '../src/domain/kits/shadcn-pairings.js';
import { SPARTAN_PAIRINGS } from '../src/domain/kits/spartan-pairings.js';
import { SHADCN_STYLES } from '../src/domain/kits/shadcn.js';
import type { PairingRow } from '../src/domain/kits/pairings.js';
import { SPARTAN_STYLES } from '../src/domain/kits/spartan.js';
import { STOCK } from './fixtures-shadcn.js';
import { BRANDS, createRandom, randomHex } from './helpers.js';

const APPEARANCES: readonly Appearance[] = ['neutral', 'balanced', 'expressive'];
const system = createDesignSystem({ brand: { primary: '#2563eb' } });

// What may still fail in a generated theme. Everything here is documented in CONTRACT §11.
const FADED = new Set([
  'input.focus.halo',
  'tabs.focus.halo',
  'button.destructive.focus.border',
  'button.destructive.focus.halo',
  'calendar.day.outside',
  'calendar.day.selected.sublabel',
  'combobox-chip.remove-icon',
  'command.input.placeholder',
  'trace.description',
]);
const LUMA = ['switch.unchecked.track', 'switch.unchecked.thumb', 'radio.unchecked.border'];

const usesPrimary = ({ foreground, background }: KitCheck): boolean =>
  /\bprimary\b/.test(`${foreground} ${background}`);

function sweep(options: SpartanOptions & { readonly style: SpartanStyle }): string[] {
  const { style } = options;
  const random = createRandom(23);
  const brands = [...BRANDS, ...Array.from({ length: 30 }, () => randomHex(random))];

  return brands.flatMap((primary, i) =>
    (i < BRANDS.length ? APPEARANCES : [APPEARANCES[i % 3] as Appearance]).flatMap((appearance) =>
      checkSpartan(spartanValues(createDesignSystem({ brand: { primary }, appearance }), options), {
        style,
      })
        .filter(({ passes }) => !passes)
        .filter(({ id, faded }) => !(faded && FADED.has(id)))
        .filter(({ id }) => !(style === 'luma' && LUMA.includes(id)))
        .filter((check) => options.primary === 'readable' || !usesPrimary(check))
        .map((c) => `${primary} ${appearance} ${c.mode} ${c.id} on ${c.background} ${c.ratio}`),
    ),
  );
}

describe('Spartan', () => {
  const ALL = SPARTAN_STYLES.map((style) => [style]);

  it.each(ALL)(
    '%s: only documented failures remain, and the exact brand color',
    (style: SpartanStyle) => {
      expect(sweep({ style })).toEqual([]);
    },
    60_000,
  );

  it.each(ALL)(
    '%s: only documented failures remain with a readable primary',
    (style: SpartanStyle) => {
      expect(sweep({ style, primary: 'readable' })).toEqual([]);
    },
    60_000,
  );

  it('finds the failures of the stock theme', () => {
    // Spartan ships the same values as shadcn/ui for these variables.
    const worst = (id: string, mode: string, style?: SpartanStyle): number =>
      Math.min(
        ...checkSpartan(STOCK, { style })
          .filter((c) => c.id === id && c.mode === mode)
          .map(({ ratio }) => ratio),
      );

    expect(Math.abs(worst('button.destructive.hover', 'light') - 3.31)).toBeLessThan(0.02);
    expect(Math.abs(worst('avatar.fallback', 'light') - 4.35)).toBeLessThan(0.02);
    expect(Math.abs(worst('button.destructive.rest', 'light', 'nova') - 3.98)).toBeLessThan(0.02);
    // Seen in Chrome: 4.28 on the footer of a dark card, which only nova tints.
    expect(
      Math.abs(worst('button.destructive.rest.in-dialog-footer', 'dark', 'nova') - 4.28),
    ).toBeLessThan(0.02);
    expect(worst('button.destructive.rest.in-dialog-footer', 'dark', 'vega')).toBe(Infinity);
    expect(worst('questionnaire.choice.hover.description', 'light', 'maia')).toBeLessThan(4.5);
  });

  it.each([
    ['Spartan', SPARTAN_PAIRINGS],
    ['shadcn/ui', SHADCN_PAIRINGS],
  ])('%s: no pairing is listed twice', (_: string, rows: readonly PairingRow[]) => {
    const seen = rows.flatMap(([id, kind, mode, fg, layers, surfaces, styles, under]) =>
      styles
        .replace('all', SPARTAN_STYLES.join(' '))
        .replace('current', SHADCN_STYLES.join(' '))
        .split(' ')
        .flatMap((style) =>
          (mode === 'both' ? ['light', 'dark'] : [mode]).map((m) =>
            [id, kind, m, fg, layers, surfaces, under, style].join('|'),
          ),
        ),
    );

    expect(seen.filter((key, i) => seen.indexOf(key) !== i)).toEqual([]);
  });

  it('is as strong as the selector of the Spartan generator', () => {
    const css = toSpartan(system);

    expect(css).toContain('.dark,\n:root.dark {\n  --background: ');
    expect(css).toContain('  --color-primary: var(--primary);');
  });

  it('means the same as in shadcn/ui', () => {
    for (const style of SPARTAN_STYLES) {
      expect(spartanValues(system, { style })).toEqual(shadcnValues(system, { style }));
    }
  });

  it('rejects the styles only shadcn/ui has', () => {
    expect(() => toSpartan(system, { style: 'rhea' as SpartanStyle })).toThrow('style must be');
    expect(() => checkSpartan(STOCK, { style: 'sera' as SpartanStyle })).toThrow('style must be');
  });
});
