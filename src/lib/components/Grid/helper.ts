import { GapProps, GridSpacing, GridSpacingSize } from "./types";

/**
 * Converts a spacing prop to module class names, named as {prefix}-{size} for base and {prefix}-{breakpoint}-{size} for
 * the others, e.g. ("gap", { base: "sm", lgUp: "xl" }) => ["gap-sm", "gap-lg-xl"].
 */
export const getSpacingClasses = (prefix: string, spacing: GridSpacing | undefined) => {
  // A single value already applies to all breakpoints
  if (typeof spacing === "string") return [`${prefix}-${spacing}`];
  return Object.entries<GridSpacingSize | undefined>(spacing ?? {})
    .filter(([, value]) => value !== undefined)
    .map(([breakpoint, value]) =>
      // Class names and CSS variables use the plain breakpoint names, e.g. lgUp => gap-lg-xl, --mtf-grid-lg-gap
      breakpoint === "base" ? `${prefix}-${value}` : `${prefix}-${breakpoint.replace(/Up$/, "")}-${value}`,
    );
};

/**
 * Converts gap props to module class names. Each class sets the related public CSS variable (--mtf-grid-{breakpoint}-gap
 * etc.) on the element.
 */
export const getGapClasses = ({ gap, rowGap, columnGap }: GapProps) => [
  ...getSpacingClasses("gap", gap),
  ...getSpacingClasses("row-gap", rowGap),
  ...getSpacingClasses("column-gap", columnGap),
];
