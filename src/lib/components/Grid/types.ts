import { ReactElement } from "react";
import { RowProps } from "./components/Row";
import { StandardProps, Size7 } from "../../types";

/**
 * GridSpacing is a spacing token, or spacing tokens per breakpoint. Breakpoints work mobile-first: each breakpoint
 * applies to its width and above, so a breakpoint without a value takes the value of the closest smaller breakpoint.
 *
 * @example
 * gap="md"
 * gap={{ base: "sm", lgUp: "xl" }}
 */
export type GridSpacingSize = Size7 | "none";
export type GridSpacing = GridSpacingSize | Partial<Record<"base" | "xsUp" | "smUp" | "mdUp" | "lgUp" | "xlUp" | "xxlUp", GridSpacingSize>>;

export type GapProps = {
  /** Space between cols, both horizontally and vertically */
  gap?: GridSpacing;
  /** Vertical space between cols wrapped onto a new line. Takes precedence over gap */
  rowGap?: GridSpacing;
  /** Horizontal space between side by side cols. Takes precedence over gap */
  columnGap?: GridSpacing;
};

export type GridProps = {
  colProps?: StandardProps;
  children: ReactElement<RowProps> | (ReactElement<RowProps> | null | boolean)[] | null | boolean;
} & GridDefaultableProps;

export type GridDefaultableProps = {
  /** Padding of the Grid, on all sides */
  padding?: GridSpacing;
} & GapProps;
