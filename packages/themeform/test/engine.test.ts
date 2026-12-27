import { describe, expect, it } from 'bun:test';
import { type Appearance, type DesignSystem, createDesignSystem } from '../src/index.js';
import { contrast, hueDistance, luminance, toOklch } from '../src/domain/color.js';
import { STEPS } from '../src/domain/scale.js';
import { BRANDS, MODES, createRandom, failures, randomHex } from './helpers.js';

const APPEARANCES: readonly Appearance[] = ['neutral', 'balanced', 'expressive'];

/** Everything wrong with a system. Collected, not asserted one by one, to keep large sweeps fast. */
function problems(system: DesignSystem, brand: string): string[] {
  const found = failures(system);

  for (const mode of MODES) {
    const { families } = system[mode];

    if (families.primary?.roles.solid.value !== brand) {
      found.push(`${mode} ${brand} changed`);
    }

    for (const [name, { scale, roles }] of Object.entries(families)) {
      const levels = STEPS.map((step) => luminance(scale[step]));

      // 50 is lightest and 950 darkest in both modes.
      if (levels.some((level, i) => i > 0 && level >= (levels[i - 1] ?? 0))) {
        found.push(`${mode} ${brand} ${name} scale is not monotonic`);
      }

      const fills = [roles.solid, roles.solidHover, roles.solidActive].map(({ value }) => value);

      if (new Set(fills).size < 3) {
        found.push(`${mode} ${brand} ${name} states are identical: ${fills.join(' ')}`);
      }
    }
  }

  return found;
}

describe('appearance', () => {
  const surfaces = (primary: string, appearance: Appearance) =>
    createDesignSystem({ brand: { primary }, appearance });
  const chroma = (hex: string): number => toOklch(hex).c;

  it('gives three visibly different themes for every chromatic brand', () => {
    const tooClose: string[] = [];

    for (const primary of BRANDS.filter((brand) => chroma(brand) > 0.06)) {
      const [neutral, balanced, expressive] = APPEARANCES.map((name) => surfaces(primary, name));

      for (const mode of MODES) {
        const page = [neutral, balanced, expressive].map((s) =>
          chroma(s![mode].surface.canvas.value),
        );
        const card = [neutral, balanced, expressive].map((s) =>
          chroma(s![mode].surface.raised.value),
        );

        if (
          page[1]! - page[0]! < 0.005 ||
          page[2]! - page[1]! < 0.01 ||
          card[2]! - card[1]! < 0.004
        ) {
          tooClose.push(`${mode} ${primary}: page ${page.join(' ')}, card ${card.join(' ')}`);
        }
      }
    }

    expect(tooClose).toEqual([]);
  });

  it('keeps surfaces gray for a gray brand', () => {
    for (const mode of MODES) {
      for (const { value } of Object.values(surfaces('#808080', 'expressive')[mode].surface)) {
        expect(chroma(value)).toBeLessThan(0.002);
      }
    }
  });
});

describe('engine', () => {
  it.each(BRANDS.map((brand) => [brand]))('%s passes every pairing', (brand: string) => {
    for (const appearance of APPEARANCES) {
      expect(
        problems(createDesignSystem({ brand: { primary: brand }, appearance }), brand),
      ).toEqual([]);
    }
  });

  it('passes every pairing for 3000 random brands', () => {
    const random = createRandom(42);

    for (let i = 0; i < 3000; i++) {
      const brand = randomHex(random);
      const appearance = APPEARANCES[i % 3] as Appearance;

      expect(
        problems(createDesignSystem({ brand: { primary: brand }, appearance }), brand),
      ).toEqual([]);
    }
  }, 60_000);

  it('passes with every brand role supplied at random', () => {
    const random = createRandom(7);
    const next = (): string => randomHex(random);

    for (let i = 0; i < 300; i++) {
      const system = createDesignSystem({
        brand: {
          primary: next(),
          secondary: next(),
          accent: next(),
          neutral: next(),
          success: next(),
          warning: next(),
          danger: next(),
          info: next(),
        },
        colors: { ocean: next() },
      });

      expect(failures(system)).toEqual([]);
    }
  });

  it('solves against custom surfaces', () => {
    for (const primary of BRANDS) {
      const system = createDesignSystem({
        brand: { primary },
        surfaces: {
          light: { canvas: '#f4efe6', raised: '#fffaf2', overlay: '#ffffff', muted: '#e9e1d3' },
          dark: { canvas: '#1e1e2e', raised: '#262637', overlay: '#2b2b3d', muted: '#313244' },
        },
      });

      expect(system.light.surface.canvas.value).toBe('#f4efe6');
      expect(failures(system)).toEqual([]);
    }
  });

  it('keeps the dark subtle fill visible on a card and an overlay', () => {
    const random = createRandom(3);

    for (let i = 0; i < 500; i++) {
      const { dark } = createDesignSystem({ brand: { primary: randomHex(random) } });
      const { subtle } = dark.families.primary?.roles ?? {};

      for (const surface of [dark.surface.raised, dark.surface.overlay]) {
        expect(contrast(subtle?.value ?? '', surface.value)).toBeGreaterThan(1.24);
      }
    }
  });

  it('puts readable text on every fill without touching the fill', () => {
    const label = (primary: string): string | undefined =>
      createDesignSystem({ brand: { primary } }).light.families.primary?.roles.onSolid.value;

    expect(label('#2563eb')).toBe('#ffffff');
    // 4.47:1 with white, just under AA.
    expect(label('#6366f1')).toBe('#000000');
  });

  it('reports a failing label override and leaves it in place', () => {
    const system = createDesignSystem({
      brand: { primary: { color: '#6366f1', onSolid: '#fff' } },
    });
    const errors = system.issues.filter(({ code }) => code === 'CONTRAST_BELOW_MINIMUM');

    expect(system.light.families.primary?.roles.onSolid.value).toBe('#ffffff');
    // The resting fill in each mode. Hover and pressed darken, so they pass.
    expect(errors.map(({ message }) => message)).toEqual([
      'light: primary.onSolid on primary.solid is 4.46:1, below 4.5:1',
      'dark: primary.onSolid on primary.solid is 4.46:1, below 4.5:1',
    ]);
  });

  it('darkens states unless the label or visibility would suffer', () => {
    const change = (primary: string): number => {
      const roles = createDesignSystem({ brand: { primary } }).light.families.primary?.roles;

      return Math.sign(
        luminance(roles?.solidActive.value ?? '') - luminance(roles?.solid.value ?? ''),
      );
    };

    expect(change('#2563eb')).toBe(-1);
    expect(change('#facc15')).toBe(-1);
    // Dark label at 4.70:1: darkening would fail.
    expect(change('#6366f1')).toBe(1);
    // Too dark for a darker state to be seen.
    expect(change('#18181b')).toBe(1);
  });

  it('outlines a fill that nearly matches the page', () => {
    const { light, dark } = createDesignSystem({ brand: { primary: '#ffffff' } });

    expect(light.families.primary?.outline?.ref).toBe('primary.500');
    expect(dark.families.primary?.outline).toBeUndefined();
  });

  it('turns dark yellows toward amber and leaves blues alone', () => {
    const text = (primary: string): number =>
      toOklch(
        createDesignSystem({ brand: { primary } }).light.families.primary?.roles.text.value ?? '',
      ).h;

    expect(text('#facc15')).toBeLessThan(75);
    expect(hueDistance(text('#2563eb'), toOklch('#2563eb').h)).toBeLessThan(5);
  });

  it('warns when danger looks like the brand', () => {
    const codes = (primary: string): string[] =>
      createDesignSystem({ brand: { primary } }).issues.map(({ code }) => code);

    expect(codes('#ef4444')).toEqual(['DANGER_RESEMBLES_PRIMARY']);
    expect(codes('#2563eb')).toEqual([]);
    expect(codes('#18181b')).toEqual([]);
  });

  it('never invents secondary or accent', () => {
    const { source } = createDesignSystem({ brand: { primary: '#2563eb' } });

    expect(Object.keys(source).toSorted()).toEqual(
      ['danger', 'info', 'neutral', 'primary', 'success', 'warning'].toSorted(),
    );
  });

  it('is deterministic, serializable and does not mutate its input', () => {
    const config = Object.freeze({ brand: Object.freeze({ primary: '#2563eb' }) });
    const first = createDesignSystem(config);

    expect(createDesignSystem(config)).toEqual(first);
    expect(JSON.parse(JSON.stringify(first))).toEqual(first);
  });
});
