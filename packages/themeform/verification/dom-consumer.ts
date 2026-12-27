// Type-checked without Node types (tsconfig.dom.json): catches Node-only APIs leaking into the
// public declarations. Uses the public API the way a browser consumer would.
import {
  type DesignSystem,
  type DesignSystemConfig,
  createDesignSystem,
  toCss,
} from '@velakit/themeform';

const config: DesignSystemConfig = {
  brand: { primary: { color: '#6366f1', onSolid: '#ffffff' }, neutral: '#18181b' },
  colors: { ocean: '#0891b2' },
  appearance: 'balanced',
  surfaces: { dark: { canvas: '#0a0a0a' } },
};

export function apply(style: HTMLStyleElement): readonly string[] {
  const system: DesignSystem = createDesignSystem(config);

  style.textContent = toCss(system, { prefix: 'app' });

  return system.issues.map(({ message }) => message);
}
