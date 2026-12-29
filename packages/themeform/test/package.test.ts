import { describe, expect, it } from 'bun:test';

describe('package entry', () => {
  it('exports only the intended runtime values', async () => {
    const entry: object = await import('../src/index.js');

    expect(Object.keys(entry).toSorted()).toEqual([
      'createDesignSystem',
      'defineDesignSystem',
      'toCss',
      'toTailwind',
    ]);
  });

  it('exports only the intended shadcn values', async () => {
    const entry: object = await import('../src/shadcn.js');

    expect(Object.keys(entry).toSorted()).toEqual(['checkShadcn', 'shadcnValues', 'toShadcn']);
  });

  it('exports only the intended Spartan values', async () => {
    const entry: object = await import('../src/spartan.js');

    expect(Object.keys(entry).toSorted()).toEqual(['checkSpartan', 'spartanValues', 'toSpartan']);
  });
});
