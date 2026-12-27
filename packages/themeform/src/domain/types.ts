// Public data model. Everything here is plain, serializable data.

export type Mode = 'light' | 'dark';

/** How much of the brand hue the neutral surfaces, borders and text carry. */
export type Appearance = 'neutral' | 'balanced' | 'expressive';

/** `50` is the lightest step and `950` the darkest, in both modes. */
export type Step = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;

export type Scale = Readonly<Record<Step, string>>;

export type SurfaceName = 'canvas' | 'raised' | 'overlay' | 'muted';

export type FamilyRole =
  | 'solid'
  | 'solidHover'
  | 'solidActive'
  | 'onSolid'
  | 'subtle'
  | 'subtleHover'
  | 'subtleActive'
  | 'text'
  | 'border';

/** A resolved color and, when it is one, the scale step or token it points at. */
export interface Token {
  readonly value: string;
  /** For example `primary.700`. Absent when the color is not a scale step. */
  readonly ref?: string;
}

export interface Family {
  readonly scale: Scale;
  readonly roles: Readonly<Record<FamilyRole, Token>>;
  /** Edge for the solid fill. Present only when the fill is under 3:1 on some surface. */
  readonly outline?: Token;
}

export interface Theme {
  readonly surface: Readonly<Record<SurfaceName, Token>>;
  readonly content: { readonly default: Token; readonly muted: Token };
  readonly border: { readonly default: Token; readonly control: Token };
  readonly ring: Token;
  readonly families: Readonly<Record<string, Family>>;
}

/** One foreground on one background, as measured on the final hex values. */
export interface ContrastPair {
  readonly mode: Mode;
  readonly foreground: string;
  readonly background: string;
  readonly ratio: number;
  readonly minimum: number;
  readonly passes: boolean;
}

export type IssueCode = 'CONTRAST_BELOW_MINIMUM' | 'DANGER_RESEMBLES_PRIMARY';

export interface Issue {
  readonly code: IssueCode;
  readonly severity: 'error' | 'warning';
  readonly message: string;
  readonly pair?: ContrastPair;
}

export interface DesignSystem {
  /** Every input color, exactly as supplied (normalized to lower-case `#rrggbb`), by family. */
  readonly source: Readonly<Record<string, string>>;
  readonly light: Theme;
  readonly dark: Theme;
  /** Every pairing the engine guarantees or was asked to accept, with its measured ratio. */
  readonly contrast: readonly ContrastPair[];
  readonly issues: readonly Issue[];
}
