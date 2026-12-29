// Public entry point. Only intentional, stable exports belong here (DECISIONS 012).

export type * from './domain/types.js';
export type { BrandColors, ColorInput, DesignSystemConfig } from './app/config.js';
export type { CssOptions } from './adapters/css.js';
export { createDesignSystem } from './app/design-system.js';
export { toCss, toTailwind } from './adapters/css.js';
