// Imports the built package by name, the way a consumer would, and generates one theme.
import { createDesignSystem, toCss, toTailwind } from '@velakit/themeform';
import { checkShadcn, shadcnValues, toShadcn } from '@velakit/themeform/shadcn';
import { checkSpartan, spartanValues, toSpartan } from '@velakit/themeform/spartan';

const fail = (message) => {
  throw new Error(`runtime smoke: ${message}`);
};

const system = createDesignSystem({ brand: { primary: '#2563EB' } });

if (system.issues.length > 0) fail(JSON.stringify(system.issues));

if (system.light.families.primary.roles.solid.value !== '#2563eb') fail('source color changed');

if (system.contrast.length === 0 || system.contrast.some(({ passes }) => !passes)) fail('contrast');

if (!toCss(system).includes('--tf-primary-solid: var(--tf-primary-source);')) fail('css');

if (!toTailwind(system).includes('@theme inline')) fail('tailwind');

if (!toShadcn(system, { style: 'nova' }).includes('--primary: var(--tf-')) fail('shadcn');

const theme = shadcnValues(system, { style: 'nova', primary: 'readable' });

if (checkShadcn(theme, { style: 'nova' }).some(({ passes, faded }) => !passes && !faded)) {
  fail('shadcn checker');
}

if (!toSpartan(system, { style: 'nova' }).includes(':root.dark {')) fail('spartan');

const spartan = spartanValues(system, { style: 'nova', primary: 'readable' });

if (checkSpartan(spartan, { style: 'nova' }).some(({ passes, faded }) => !passes && !faded)) {
  fail('spartan checker');
}

console.log('runtime smoke ok');
