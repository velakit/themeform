// Writes the theme file a project would commit. Tailwind compiles it together with styles.css.
import { writeFileSync } from 'node:fs';
import { createDesignSystem } from '@velakit/themeform';
import { toSpartan } from '@velakit/themeform/spartan';

const system = createDesignSystem({ brand: { primary: '#2563eb' } });

writeFileSync(new URL('../src/theme.css', import.meta.url), toSpartan(system, { style: 'nova' }));
