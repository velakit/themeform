// The pairings a theme promises (CONTRACT §6), measured on the final colors rather than assumed.

import type { ContrastPair, Mode, Theme } from './types.js';
import { contrast } from './color.js';
import { SHAPE_MINIMUM, TEXT_MINIMUM } from './scale.js';
import { SURFACE_NAMES } from './surfaces.js';

const SUBTLE_ROLES = ['subtle', 'subtleHover', 'subtleActive'] as const;
const SOLID_ROLES = ['solid', 'solidHover', 'solidActive'] as const;

type Named = readonly [name: string, value: string];

export function measureTheme(mode: Mode, theme: Theme): ContrastPair[] {
  const pairs: ContrastPair[] = [];
  const check = (foreground: Named, backgrounds: readonly Named[], minimum: number): void => {
    for (const [background, value] of backgrounds) {
      const ratio = contrast(foreground[1], value);

      pairs.push({
        mode,
        foreground: foreground[0],
        background,
        ratio,
        minimum,
        passes: ratio >= minimum,
      });
    }
  };
  const surfaces = SURFACE_NAMES.map((name): Named => [
    `surface.${name}`,
    theme.surface[name].value,
  ]);
  const families = Object.entries(theme.families);
  const tints = families.flatMap(([name, { roles }]) =>
    SUBTLE_ROLES.map((role): Named => [`${name}.${role}`, roles[role].value]),
  );

  check(['content.default', theme.content.default.value], [...surfaces, ...tints], TEXT_MINIMUM);
  check(['content.muted', theme.content.muted.value], [...surfaces, ...tints], TEXT_MINIMUM);
  check(['border.control', theme.border.control.value], surfaces, SHAPE_MINIMUM);
  check(['ring', theme.ring.value], surfaces, SHAPE_MINIMUM);

  for (const [name, { roles }] of families) {
    const own = SUBTLE_ROLES.map((role): Named => [`${name}.${role}`, roles[role].value]);
    const solids = SOLID_ROLES.map((role): Named => [`${name}.${role}`, roles[role].value]);

    check([`${name}.text`, roles.text.value], [...surfaces, ...own], TEXT_MINIMUM);
    check([`${name}.onSolid`, roles.onSolid.value], solids, TEXT_MINIMUM);
    check([`${name}.border`, roles.border.value], surfaces, SHAPE_MINIMUM);
  }

  return pairs;
}
