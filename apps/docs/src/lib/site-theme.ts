// The site's own colors come from Themeform. The playground replaces them while you edit.
import { type DesignSystem, createDesignSystem, toCss } from '@velakit/themeform';

export const SITE_BRAND = '#a6d00b';
export const SITE_APPEARANCE = 'expressive';

export function siteSystem(): DesignSystem {
  return createDesignSystem({ brand: { primary: SITE_BRAND }, appearance: SITE_APPEARANCE });
}

/** Starlight sets its mode with `data-theme` and is dark without it. */
export function siteCss(system: DesignSystem): string {
  return toCss(system)
    .replace(':root,\n.light {', ":root[data-theme='light'],\n.light {")
    .replace('\n.dark {', '\n:root,\n.dark {');
}
