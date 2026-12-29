import { describe, expect, it } from 'bun:test';
import { createDesignSystem, toCss } from '../src/index.js';

const system = createDesignSystem({
  brand: { primary: '#6366f1' },
  colors: { 'deep-ocean': '#0891b2' },
});

function blocks(css: string): [light: string, dark: string] {
  const [light = '', dark = ''] = css.split('\n.dark {');

  return [light, dark];
}

const declared = (block: string): string[] =>
  [...block.matchAll(/^ {2}(--[\w-]+):/gm)].map(([, name]) => name as string);

describe('toCss', () => {
  it('declares the same tokens in both modes, so nested modes never inherit a stale alias', () => {
    const [light, dark] = blocks(toCss(system));

    expect(declared(light)).toEqual(declared(dark));
    expect(new Set(declared(light)).size).toBe(declared(light).length);
    expect(light).toContain(':root,\n.light {\n  color-scheme: light;');
    expect(dark).toContain('color-scheme: dark;');
  });

  it('writes references, and every reference resolves in its own block', () => {
    for (const block of blocks(toCss(system))) {
      const names = new Set(declared(block));
      const used = [...block.matchAll(/var\((--[\w-]+)\)/g)].map(([, name]) => name as string);

      const literalRoles = [...block.matchAll(/^ {2}--tf-([\w-]+): (?:#|transparent)/gm)]
        .map(([, name]) => name as string)
        .filter((name) => !/-(?:source|\d+)$/.test(name) && !name.startsWith('surface-'));

      // Everything else that is not a primitive must point at one.
      expect(
        literalRoles.filter(
          (name) => !/-(?:solid-hover|solid-active|on-solid|outline)$/.test(name),
        ),
      ).toEqual([]);
      expect(used.filter((name) => !names.has(name))).toEqual([]);
    }

    expect(toCss(system)).toContain('--tf-primary-solid: var(--tf-primary-source);');
    expect(toCss(system)).toContain('--tf-deep-ocean-solid-hover: #');
  });

  it('declares an outline for every family, transparent when none is needed', () => {
    expect(toCss(system)).toContain('--tf-primary-outline: transparent;');
    expect(toCss(createDesignSystem({ brand: { primary: '#facc15' } }))).toContain(
      '--tf-primary-outline: var(--tf-primary-500);',
    );
  });

  it('changes or removes the prefix', () => {
    expect(toCss(system, { prefix: 'acme' })).toContain('--acme-ring: var(--acme-primary-500);');
    expect(toCss(system, { prefix: '' })).toContain('--ring: var(--primary-500);');
    expect(() => toCss(system, { prefix: 'a b' })).toThrow(TypeError);
  });

  it('rejects a color whose variables would replace those of another', () => {
    const clash = createDesignSystem({
      brand: { primary: '#2563eb' },
      colors: { 'primary-on': '#0891b2' },
    });

    expect(() => toCss(clash)).toThrow('--tf-primary-on-solid');
  });
});
