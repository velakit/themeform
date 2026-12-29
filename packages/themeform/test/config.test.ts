import { describe, expect, it } from 'bun:test';
import { type DesignSystemConfig, createDesignSystem, defineDesignSystem } from '../src/index.js';

const primary = '#2563eb';

describe('config', () => {
  it.each([
    ['config must be an object', undefined],
    ['brand must be an object', {}],
    ['brand.primary must be an opaque hex color', { brand: {} }],
    ['brand.primary must be an opaque hex color', { brand: { primary: 'blue' } }],
    ['brand.primary.color must be', { brand: { primary: { onSolid: '#fff' } } }],
    ['brand.primary.onSolid must be', { brand: { primary: { color: primary, onSolid: 'x' } } }],
    ['unknown option brand.primry', { brand: { primary, primry: '#fff' } }],
    ['unknown option theme', { brand: { primary }, theme: {} }],
    ['appearance must be', { brand: { primary }, appearance: 'loud' }],
    ['colors.Ocean must be lower-case', { brand: { primary }, colors: { Ocean: '#0891b2' } }],
    ['colors.border is a reserved name', { brand: { primary }, colors: { border: '#0891b2' } }],
    ['colors.danger is a reserved name', { brand: { primary }, colors: { danger: '#0891b2' } }],
    ['surfaces.light.canvas must be', { brand: { primary }, surfaces: { light: { canvas: 1 } } }],
    ['unknown option surfaces.dim', { brand: { primary }, surfaces: { dim: {} } }],
    ['too close to mid-gray', { brand: { primary }, surfaces: { light: { canvas: '#808080' } } }],
    ['too close to mid-gray', { brand: { primary }, surfaces: { dark: { canvas: '#ffffff' } } }],
  ])('rejects: %s', (message: string, config: unknown) => {
    expect(() => createDesignSystem(config as DesignSystemConfig)).toThrow(message);
    expect(() => createDesignSystem(config as DesignSystemConfig)).toThrow(TypeError);
  });

  it('keeps every supplied color as a source', () => {
    const { source } = createDesignSystem({
      brand: { primary: '#2563EB', neutral: '#291325', warning: { color: '#FC0' } },
      colors: { 'deep-ocean': '#0891B2' },
    });

    expect(source).toMatchObject({
      primary: '#2563eb',
      neutral: '#291325',
      warning: '#ffcc00',
      'deep-ocean': '#0891b2',
    });
  });

  it('ignores the outputs of a project configuration', () => {
    const brand = { primary: '#2563eb' };
    const config = defineDesignSystem({ brand, outputs: [{ format: 'css', path: 'a.css' }] });

    expect(createDesignSystem(config)).toEqual(createDesignSystem({ brand }));
  });
});
