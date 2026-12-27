// Semantic roles for one color family (CONTRACT §5).

import type { Family, FamilyRole, Scale, Token } from './types.js';
import { contrast, toHex, toOklch } from './color.js';
import { DEPTH, type Depth, SHAPE_MINIMUM, TEXT_MINIMUM, createScale, stepAt } from './scale.js';
import { type Foundation, SURFACE_NAMES } from './surfaces.js';

const WHITE = '#ffffff';
const BLACK = '#000000';
const HOVER_SHIFT = 0.05;
const ACTIVE_SHIFT = 0.1;
// Below this lightness, differences are invisible or round away entirely.
const VISIBLE_BLACK = 0.17;

export interface FamilyInput {
  readonly name: string;
  readonly source: string;
  /** Explicit label color. Used as given; a failing one is reported, never replaced. */
  readonly onSolid?: string;
  /** Take the solid from the scale instead of the source, so it contrasts with each mode. */
  readonly adaptiveSolid?: boolean;
}

function chooseLabel(solid: string, name: string, scale: Scale): Token {
  if (contrast(WHITE, solid) >= TEXT_MINIMUM) {
    return { value: WHITE };
  }

  if (contrast(scale[950], solid) >= TEXT_MINIMUM) {
    return { value: scale[950], ref: `${name}.950` };
  }

  // White failed, so black passes: every color reaches 4.5:1 with at least one of them.
  return { value: BLACK };
}

/**
 * Hover and pressed fills. They darken, as people expect, unless that would drop the label below
 * its minimum or is too dark to see. Then they lighten.
 */
function createStates(solid: string, label: string): [hover: string, active: string] {
  const color = toOklch(solid);
  const shift = (amount: number): string => toHex({ ...color, l: color.l + amount });
  const darker: [string, string] = [shift(-HOVER_SHIFT), shift(-ACTIVE_SHIFT)];
  const isVisible = color.l - ACTIVE_SHIFT >= VISIBLE_BLACK;
  // A label that already fails, set by hand, must not fail further.
  const minimum = Math.min(TEXT_MINIMUM, contrast(label, solid));

  if (isVisible && darker.every((fill) => contrast(label, fill) >= minimum)) {
    return darker;
  }

  const from = Math.max(color.l, VISIBLE_BLACK) - color.l;

  return [shift(from + HOVER_SHIFT), shift(from + ACTIVE_SHIFT)];
}

export function createFamily(input: FamilyInput, foundation: Foundation): Family {
  const { name, source } = input;
  const { mode, surfaces } = foundation;
  const scale = createScale(source, foundation);
  const at = (depth: Depth): Token => {
    const step = stepAt(mode, depth);

    return { value: scale[step], ref: `${name}.${step}` };
  };
  const solid: Token = input.adaptiveSolid
    ? at(DEPTH.strong)
    : { value: source, ref: `${name}.source` };
  const label = input.onSolid ? { value: input.onSolid } : chooseLabel(solid.value, name, scale);
  const [hover, active] = createStates(solid.value, label.value);
  const stands = SURFACE_NAMES.every(
    (surface) => contrast(solid.value, surfaces[surface]) >= SHAPE_MINIMUM,
  );
  const roles: Record<FamilyRole, Token> = {
    solid,
    solidHover: { value: hover },
    solidActive: { value: active },
    onSolid: label,
    subtle: at(DEPTH.subtle),
    subtleHover: at(DEPTH.subtleHover),
    subtleActive: at(DEPTH.subtleActive),
    text: at(DEPTH.text),
    border: at(DEPTH.border),
  };

  return { scale, roles, ...(!stands && { outline: roles.border }) };
}
