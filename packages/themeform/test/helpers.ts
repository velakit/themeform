import type { DesignSystem, Mode } from '../src/index.js';

export const MODES: readonly Mode[] = ['light', 'dark'];

/** Blue, yellow, violet, neon, near-black, red, pink, white, black, gray, cyan, indigo. */
export const BRANDS = [
  '#2563eb',
  '#facc15',
  '#7c3aed',
  '#00ff88',
  '#18181b',
  '#ef4444',
  '#ffaccb',
  '#ffffff',
  '#000000',
  '#808080',
  '#06b6d4',
  '#6366f1',
] as const;

/** Mulberry32: seeded, so a failing random color is reproducible. */
export function createRandom(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;

    let t = Math.imul(state ^ (state >>> 15), 1 | state);

    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export function randomHex(random: () => number): string {
  const n = Math.floor(random() * 0x1000000);

  return `#${n.toString(16).padStart(6, '0')}`;
}

export function failures(system: DesignSystem): string[] {
  return system.contrast
    .filter(({ passes }) => !passes)
    .map((p) => `${p.mode} ${p.foreground} on ${p.background} ${p.ratio}`);
}
