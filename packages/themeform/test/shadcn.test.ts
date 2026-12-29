import { describe, expect, it } from 'bun:test';
import {
  type Appearance,
  type DesignSystemConfig,
  createDesignSystem,
  toCss,
  toTailwind,
} from '../src/index.js';
import {
  type ShadcnCheck,
  type ShadcnOptions,
  type ShadcnStyle,
  checkShadcn,
  shadcnValues,
  toShadcn,
} from '../src/shadcn.js';
import { SHADCN_STYLES } from '../src/domain/kits/shadcn.js';
import { STOCK } from './fixtures-shadcn.js';
import { BRANDS, createRandom, randomHex } from './helpers.js';

const APPEARANCES: readonly Appearance[] = ['neutral', 'balanced', 'expressive'];
const system = createDesignSystem({ brand: { primary: '#2563eb' } });

const usesPrimary = ({ foreground, background }: ShadcnCheck): boolean =>
  /\bprimary\b/.test(`${foreground} ${background}`);

// What may still fail in a generated theme. Everything here is documented in CONTRACT §9.
const FADED = new Set([
  'input.focus.halo',
  'tabs.focus.halo',
  'button.destructive.focus.border',
  'button.destructive.focus.halo',
  'combobox-chips.placeholder',
  'combobox-chip.remove-icon',
  'command.input.placeholder',
  'calendar.day.selected.sublabel',
  'trace.description',
  'badge.destructive.hover',
  'select-trigger.icon',
]);
const SWITCH = ['switch.unchecked.track', 'switch.unchecked.thumb'];
const CONFLICTS: Readonly<Partial<Record<ShadcnStyle, readonly string[]>>> = {
  luma: SWITCH,
  rhea: SWITCH,
  'new-york': ['button.destructive.rest', 'bubble.destructive.hover', 'badge.destructive.hover'],
};

/** Failures that the contract does not allow. */
function unexpected(
  options: ShadcnOptions & { readonly style: ShadcnStyle },
  brand: string,
  appearance: Appearance,
  surfaces?: DesignSystemConfig['surfaces'],
): string[] {
  const { style } = options;
  const theme = shadcnValues(
    createDesignSystem({ brand: { primary: brand }, appearance, ...(surfaces && { surfaces }) }),
    options,
  );

  return checkShadcn(theme, { style })
    .filter(({ passes }) => !passes)
    .filter(({ id, faded }) => !(faded && FADED.has(id)) && !CONFLICTS[style]?.includes(id))
    .filter((check) => options.primary === 'readable' || !usesPrimary(check))
    .map((c) => `${brand} ${appearance} ${c.mode} ${c.id} on ${c.background} ${c.ratio}`);
}

function sweep(
  options: ShadcnOptions & { readonly style: ShadcnStyle },
  count: number,
  surfaces?: DesignSystemConfig['surfaces'],
): string[] {
  const random = createRandom(11);
  const brands = [...BRANDS, ...Array.from({ length: count }, () => randomHex(random))];

  return brands.flatMap((brand, i) =>
    i < BRANDS.length
      ? APPEARANCES.flatMap((appearance) => unexpected(options, brand, appearance, surfaces))
      : unexpected(options, brand, APPEARANCES[i % 3] as Appearance, surfaces),
  );
}

describe('checkShadcn', () => {
  const worst = (id: string, mode: string): number =>
    Math.min(
      ...checkShadcn(STOCK)
        .filter((c) => c.id === id && c.mode === mode)
        .map(({ ratio }) => ratio),
    );

  // Measured independently, and reported in shadcn-ui/ui issues 12518 and 12521.
  it.each([
    ['button.destructive.rest', 'light', 3.98],
    ['button.destructive.hover', 'light', 3.31],
    ['button.destructive.hover', 'dark', 3.83],
    ['avatar.fallback', 'light', 4.35],
    ['input.focus.border', 'light', 2.58],
  ])('finds the known stock failure %s in %s', (id: string, mode: string, ratio: number) => {
    expect(Math.abs(worst(id, mode) - ratio)).toBeLessThan(0.02);
  });

  it('tells a color faded by the component from a color that is too weak', () => {
    const failing = checkShadcn(STOCK).filter(({ passes }) => !passes);
    const faded = (id: string): boolean | undefined => failing.find((c) => c.id === id)?.faded;

    expect(faded('button.destructive.rest')).toBe(false);
    expect(faded('input.border')).toBe(false);
    expect(faded('switch.unchecked.track')).toBe(false);
    expect(faded('command.input.placeholder')).toBe(true);
    expect(checkShadcn(STOCK).some((c) => c.passes && c.faded)).toBe(false);
  });

  it('checks only the pairings of the given style', () => {
    const count = (style?: ShadcnStyle): number =>
      checkShadcn(STOCK, style ? { style } : {}).length;

    expect(count('nova')).toBeLessThan(count());
    expect(count('new-york')).toBeGreaterThan(0);
  });

  it('names the variable that is missing or unreadable', () => {
    const light = Object.fromEntries(Object.entries(STOCK.light).filter(([k]) => k !== 'ring'));

    expect(() => checkShadcn({ ...STOCK, light })).toThrow('the light theme has no --ring');
    expect(() => checkShadcn({ ...STOCK, dark: { ...STOCK.dark, ring: 'hotpink' } })).toThrow(
      "dark --ring must be a hex or oklch() color, not 'hotpink'",
    );
    expect(() => checkShadcn(STOCK, { style: 'neo' as ShadcnStyle })).toThrow('style must be');
  });
});

describe('toShadcn', () => {
  const ALL = [...SHADCN_STYLES, 'new-york'].map((style) => [style]);

  it.each(ALL)(
    '%s: only documented failures remain, and the exact brand color',
    (style: ShadcnStyle) => {
      expect(sweep({ style }, 30)).toEqual([]);
    },
    60_000,
  );

  it.each(ALL)(
    '%s: only documented failures remain with a readable primary',
    (style: ShadcnStyle) => {
      expect(sweep({ style, primary: 'readable' }, 30)).toEqual([]);
    },
    60_000,
  );

  it('keeps text readable on near-black surfaces a project already has', () => {
    const dark = { canvas: '#09090b', raised: '#18181b', overlay: '#27272a', muted: '#27272a' };

    const failing = sweep({ style: 'nova', primary: 'readable' }, 0, { dark });

    expect(failing.filter((failure) => !failure.includes('switch.unchecked.track'))).toEqual([]);
  });

  it('rejects options it does not know', () => {
    expect(() => toShadcn(system, { style: 'base-luma' as ShadcnStyle })).toThrow(
      'without its base-',
    );
    expect(() => shadcnValues(system, { primary: 'readble' as 'readable' })).toThrow(
      "primary must be 'exact' or 'readable'",
    );
  });

  it('keeps the exact brand color as --primary by default', () => {
    for (const mode of ['light', 'dark'] as const) {
      expect(shadcnValues(system)[mode].primary).toBe('#2563eb');
      expect(shadcnValues(system, { primary: 'readable' })[mode].primary).not.toBe('#2563eb');
    }
  });

  it('keeps white text readable on the new-york delete button', () => {
    const ratio = (style?: ShadcnStyle): number =>
      Math.min(
        ...checkShadcn(shadcnValues(system, style ? { style } : {}), { style: 'new-york' })
          .filter(
            ({ id, foreground }) => id === 'button.destructive.rest' && foreground === 'white',
          )
          .map((check) => check.ratio),
      );

    expect(ratio('new-york')).toBeGreaterThan(4.5);
    expect(ratio('nova')).toBeLessThan(4.5);
  });

  it('defines every stock variable in both modes and maps each to a utility', () => {
    const css = toShadcn(system);
    const [, light = '', dark = '', theme = ''] =
      /:root,\n\.light \{\n( {2}--background[^}]*)\}\n\n\.dark \{\n([^}]*)\}\n\n@theme inline \{\n([^}]*)\}/.exec(
        css,
      ) ?? [];

    for (const name of Object.keys(STOCK.light)) {
      expect(light).toContain(`  --${name}: `);
      expect(dark).toContain(`  --${name}: `);
      expect(theme).toContain(`  --color-${name}: var(--${name});`);
    }
  });

  it('refers only to variables it declares', () => {
    for (const options of [{}, { prefix: 'acme' }, { style: 'new-york', primary: 'readable' }]) {
      const css = toShadcn(system, options as ShadcnOptions);
      const declared = new Set(Array.from(css.matchAll(/^ {2}(--[\w-]+):/gm), ([, name]) => name));
      const missing = Array.from(css.matchAll(/var\((--[\w-]+)\)/g), ([, name]) => name).filter(
        (name) => !declared.has(name),
      );

      expect(missing).toEqual([]);
    }
  });

  it('rejects a prefix that makes names clash', () => {
    expect(() => toShadcn(system, { prefix: '' })).toThrow('--ring clash');
    expect(() => toShadcn(system, { prefix: 'sidebar' })).toThrow('--sidebar-ring clash');
  });
});

describe('toTailwind', () => {
  it('adds a utility for every variable', () => {
    const css = toTailwind(system);
    const [, light = ''] = /:root,\n\.light \{([^}]*)\}/.exec(css) ?? [];

    expect(css.startsWith(toCss(system))).toBe(true);

    for (const [, name] of light.matchAll(/--tf-([\w-]+):/g)) {
      expect(css).toContain(`  --color-${name}: var(--tf-${name});`);
    }
  });
});
