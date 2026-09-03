import type { CSSProperties } from "react";

/**
 * Builds an inline `style` object made of CSS custom properties.
 *
 * React's `CSSProperties` has no index signature for `--*` names, so passing
 * custom properties directly requires an assertion at every call site. This
 * keeps that assertion in one place and gives the caller a type that only
 * accepts real custom-property names.
 */
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- CSSProperties has no `--*` index signature
// `undefined` is allowed for the same reason React allows it on any style value:
// the property is simply omitted, falling back to whatever the stylesheet defines.
export const cssVars = (vars: Record<`--${string}`, string | number | undefined>): CSSProperties =>
  vars;
