// The configuration file of a project (CONTRACT §10). Types and an identity helper only.

import type { CssOptions } from '../adapters/css.js';
import type { ShadcnOptions } from '../domain/kits/shadcn.js';
import type { SpartanOptions } from '../domain/kits/spartan.js';
import type { DesignSystemConfig } from './config.js';

interface OutputFile {
  /** Relative to the configuration file. */
  readonly path: string;
}

export type OutputConfig =
  | (OutputFile & CssOptions & { readonly format: 'css' })
  | (OutputFile & CssOptions & { readonly format: 'tailwind' })
  | (OutputFile & CssOptions & ShadcnOptions & { readonly format: 'shadcn' })
  | (OutputFile & CssOptions & SpartanOptions & { readonly format: 'spartan' });

export interface ThemeformConfig extends DesignSystemConfig {
  /** The files `themeform generate` writes. */
  readonly outputs: readonly OutputConfig[];
}

/** Returns `config` unchanged. Gives `themeform.config.ts` types and completion. */
export const defineDesignSystem = (config: ThemeformConfig): ThemeformConfig => config;
