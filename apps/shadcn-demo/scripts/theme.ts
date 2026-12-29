// Writes the theme file a project would commit. Tailwind compiles it together with globals.css.
import { writeFileSync } from 'node:fs';
import { createDesignSystem } from '@velakit/themeform';
import { toShadcn } from '@velakit/themeform/shadcn';

const system = createDesignSystem({ brand: { primary: '#2563eb' } });

writeFileSync(new URL('../src/theme.css', import.meta.url), toShadcn(system, { style: 'nova' }));
