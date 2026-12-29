// What each shadcn/ui variable means in Themeform's terms (CONTRACT §8).

import type { DesignSystem, Family, FamilyRole, Mode, Token } from '../types.js';
import { DEPTH, type Depth, stepAt } from '../scale.js';

/** The styles the shadcn CLI offers today. */
export const SHADCN_STYLES = [
  'nova',
  'vega',
  'maia',
  'lyra',
  'mira',
  'luma',
  'rhea',
  'sera',
] as const;

/** `new-york` also covers `new-york-v4` and the older `default` style. */
export type ShadcnStyle = (typeof SHADCN_STYLES)[number] | 'new-york';

export interface ShadcnOptions {
  /**
   * The style in your `components.json`, without its `base-`, `radix-`, `aria-` or `sdk-` prefix. `luma`, `rhea` and
   * `new-york` use some variables differently; the others share one theme.
   */
  readonly style?: ShadcnStyle;
  /**
   * shadcn uses `--primary` for fills and for link text. `exact` (default) keeps your brand color,
   * so links are only as readable as that color. `readable` uses a shade that passes as both.
   */
  readonly primary?: 'exact' | 'readable';
}

/** Throws unless `style` is one of `known`, or absent. */
export function assertStyle(style: unknown, known: readonly string[], hint = ''): void {
  if (style !== undefined && !known.includes(style as string)) {
    throw new TypeError(`themeform: style must be one of ${known.join(', ')}${hint}`);
  }
}

export const assertShadcnStyle = (style: unknown): void =>
  assertStyle(
    style,
    [...SHADCN_STYLES, 'new-york'],
    ', without its base-, radix-, aria- or sdk- prefix',
  );

const WHITE: Token = { value: '#ffffff' };
const CHART_STEPS = [300, 400, 500, 600, 700] as const;

/** Every variable of a current shadcn theme, plus status colors and a readable brand text color. */
export function mapShadcn(
  system: DesignSystem,
  mode: Mode,
  { style, primary = 'exact' }: ShadcnOptions = {},
): Record<string, Token> {
  assertShadcnStyle(style);

  if (primary !== 'exact' && primary !== 'readable') {
    throw new TypeError("themeform: primary must be 'exact' or 'readable'");
  }

  const theme = system[mode];
  const { families } = theme;
  const at = (name: string, depth: Depth): Token => {
    const step = stepAt(mode, depth);

    return { value: families[name]?.scale[step] as string, ref: `${name}.${step}` };
  };
  // Refer to the role, not to the step behind it, so the output explains itself.
  const named = (token: Token, ref: string): Token => ({ value: token.value, ref });
  const role = (name: string, key: FamilyRole): Token =>
    named((families[name] as Family).roles[key], `${name}.${key}`);
  // shadcn paints this color on a tint of itself, so it needs one step more than plain text.
  // new-york paints white on it instead, which a lighter dark-mode value would make unreadable.
  const danger = style === 'new-york' && mode === 'dark' ? DEPTH.text : DEPTH.textOnTint;
  // Most styles draw borders with this color. These two also fill whole text fields with it, where
  // a border-strength color looks disabled.
  const fillsInputs = style === 'luma' || style === 'rhea';
  const isReadable = primary === 'readable';
  const label = (name: string): Token => (mode === 'light' ? WHITE : at(name, 0));
  const fill = isReadable ? at('primary', DEPTH.textOnTint) : role('primary', 'solid');
  const onFill = isReadable ? label('primary') : role('primary', 'onSolid');
  const text = named(theme.content.default, 'content.default');
  const divider = named(theme.border.default, 'border.default');
  const ring = named(theme.ring, 'ring');
  const raised = named(theme.surface.raised, 'surface.raised');
  const quiet = role('neutral', 'subtle');
  const status = (name: string): Record<string, Token> => ({
    [name]: role(name, 'solid'),
    [`${name}-foreground`]: role(name, 'onSolid'),
  });

  return {
    background: named(theme.surface.canvas, 'surface.canvas'),
    foreground: text,
    card: raised,
    'card-foreground': text,
    popover: named(theme.surface.overlay, 'surface.overlay'),
    'popover-foreground': text,
    primary: fill,
    'primary-foreground': onFill,
    // In shadcn these three are quiet neutrals, not the brand's secondary and accent colors.
    secondary: quiet,
    'secondary-foreground': text,
    muted: named(theme.surface.muted, 'surface.muted'),
    'muted-foreground': at('neutral', DEPTH.textOnTint),
    accent: quiet,
    'accent-foreground': text,
    destructive: at('danger', danger),
    'destructive-foreground': label('danger'),
    border: divider,
    input: fillsInputs ? at('neutral', DEPTH.soft) : named(theme.border.control, 'border.control'),
    ring,
    ...Object.fromEntries(
      CHART_STEPS.map((step, i) => [
        `chart-${i + 1}`,
        { value: (families.primary as Family).scale[step], ref: `primary.${step}` },
      ]),
    ),
    sidebar: raised,
    'sidebar-foreground': text,
    'sidebar-primary': fill,
    'sidebar-primary-foreground': onFill,
    'sidebar-accent': quiet,
    'sidebar-accent-foreground': text,
    'sidebar-border': divider,
    'sidebar-ring': ring,
    // Not part of shadcn. Named the way most projects that add them do.
    ...status('success'),
    ...status('warning'),
    ...status('info'),
    'primary-text': role('primary', 'text'),
  };
}
