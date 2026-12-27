// Imports the built package by name, the way a consumer would, and generates one theme.
import { createDesignSystem, toCss } from '@velakit/themeform';

const fail = (message) => {
  throw new Error(`runtime smoke: ${message}`);
};

const system = createDesignSystem({ brand: { primary: '#2563EB' } });

if (system.issues.length > 0) fail(JSON.stringify(system.issues));

if (system.light.families.primary.roles.solid.value !== '#2563eb') fail('source color changed');

if (system.contrast.length === 0 || system.contrast.some(({ passes }) => !passes)) fail('contrast');

if (!toCss(system).includes('--tf-primary-solid: var(--tf-primary-source);')) fail('css');

console.log('runtime smoke ok');
