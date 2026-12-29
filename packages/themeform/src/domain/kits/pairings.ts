// How the pairings a UI kit renders are written down.

export type PairingKind = 'text' | 'shape';

/** `token` or `token/alpha`, as in Tailwind: `destructive/20` is destructive at 20% opacity. */
export type PairingRow = readonly [
  id: string,
  kind: PairingKind,
  mode: 'light' | 'dark' | 'both',
  foreground: string,
  /** Painted bottom to top over the surface. Empty when the text sits on the surface itself. */
  layers: string,
  /** Surfaces the component can sit on. Empty when the last layer is opaque. */
  surfaces: string,
  /** Style names. `current` and `all` are explained next to the check that reads them. */
  styles: string,
  /** Painted under a translucent border, but not next to it. */
  under?: string,
];
