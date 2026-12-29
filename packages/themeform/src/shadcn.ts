// Entry point for shadcn/ui projects: `@velakit/themeform/shadcn`.

export type { KitCheck, KitThemeValues } from './app/check-pairings.js';
export type { ShadcnOptions, ShadcnStyle } from './domain/kits/shadcn.js';
export { checkShadcn } from './app/check-shadcn.js';
export { shadcnValues, toShadcn } from './adapters/shadcn.js';
