import { describe, expect, it } from 'bun:test';
import { converter, wcagContrast } from 'culori';
import {
  contrast,
  hueDistance,
  labToLch,
  lchToLab,
  normalizeHex,
  parseColor,
  toHex,
  toOklab,
  toOklch,
} from '../src/domain/color.js';
import { createRandom, randomHex } from './helpers.js';

const oklab = converter('oklab');

describe('color', () => {
  it('normalizes hex input and rejects everything else', () => {
    expect(normalizeHex(' #ABC ')).toBe('#aabbcc');
    expect(normalizeHex('#6366F1')).toBe('#6366f1');

    for (const bad of ['6366f1', '#6366f', '#6366f1ff', 'red', '', undefined, 0x6366f1]) {
      expect(normalizeHex(bad)).toBeUndefined();
    }
  });

  it('agrees with culori on contrast and OKLab for random colors', () => {
    const random = createRandom(1);

    for (let i = 0; i < 2000; i++) {
      const [a, b] = [randomHex(random), randomHex(random)];
      const expected = oklab(a);
      const actual = toOklab(a);

      expect(Math.abs(contrast(a, b) - wcagContrast(a, b))).toBeLessThan(1e-6);
      expect(Math.abs(actual.l - (expected?.l ?? NaN))).toBeLessThan(1e-4);
      expect(Math.abs(actual.a - (expected?.a ?? NaN))).toBeLessThan(1e-4);
      expect(Math.abs(actual.b - (expected?.b ?? NaN))).toBeLessThan(1e-4);
    }
  });

  it('matches the WCAG extremes', () => {
    expect(contrast('#000000', '#ffffff')).toBe(21);
    expect(contrast('#6366f1', '#6366f1')).toBe(1);
  });

  it('round-trips every sampled sRGB color through OKLCH unchanged', () => {
    const random = createRandom(2);

    for (let i = 0; i < 2000; i++) {
      const hex = randomHex(random);

      expect(toHex(toOklch(hex))).toBe(hex);
      expect(toHex(labToLch(lchToLab(toOklch(hex))))).toBe(hex);
    }
  });

  it('keeps lightness and hue when a color is outside sRGB', () => {
    const mapped = toOklch(toHex({ l: 0.6, c: 0.4, h: 150 }));

    expect(mapped.c).toBeLessThan(0.25);
    expect(Math.abs(mapped.l - 0.6)).toBeLessThan(0.01);
    expect(hueDistance(mapped.h, 150)).toBeLessThan(1.5);
  });

  it('measures hue across the 0 degree boundary', () => {
    expect(hueDistance(350, 10)).toBe(20);
    expect(hueDistance(0, 180)).toBe(180);
  });

  it('reads hex and oklch() values with opacity', () => {
    const toRgb = converter('rgb');

    for (const input of [
      '#abc8',
      '#11223380',
      'oklch(0.577 0.12 27.325)',
      'oklch(50% 25% 30)',
      'oklch(0.5 none none)',
      'oklch(0.6 0.1 200deg / 40%)',
      'oklch(1 0 0 / 0.1)',
    ]) {
      const { r = 0, g = 0, b = 0, alpha = 1 } = toRgb(input) ?? {};
      const parsed = parseColor(input) ?? [];

      expect(parsed.length).toBe(4);

      for (const [i, channel] of [r, g, b, alpha].entries()) {
        const clipped = Math.min(1, Math.max(0, channel));

        expect(Math.abs((parsed[i] as number) - clipped)).toBeLessThan(0.001);
      }
    }

    expect(parseColor('hsl(222 47% 11%)')).toBeUndefined();
    expect(parseColor('oklch(1.2.3 0 0)')).toBeUndefined();
  });
});
