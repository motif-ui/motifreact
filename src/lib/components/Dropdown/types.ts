import type { IconGlobalType } from "../../types";
import type { MouseEvent } from "react";
import { OverlayRefProps, Size4SM, VariantV2 } from "../../types";

export type Spacing = "withGap" | "callout" | "noSpace";

export type DropdownProps = {
  label?: string;
  icon?: IconGlobalType;
  disabled?: boolean;
  removeCaret?: boolean;
  /**
   * ```
   * {
   *   label?: string;
   *   icon?: IconGlobalType;
   *   iconColor?: string;
   *   header?: string;
   *   action?: (event: MouseEvent) => void;
   *   disabled?: boolean;
   * }[]
   * ```
   */
  items: DropdownMenuItemProps[];
} & OverlayRefProps &
  DropdownDefaultableProps;

export type DropdownDefaultableProps = {
  shape?: "solid" | "textOnly";
  variant?: VariantV2;
  size?: Size4SM;
  pill?: boolean;
  spacing?: Spacing;
};

export type DropdownMenuItemProps = {
  label?: string;
  icon?: IconGlobalType;
  iconColor?: string;
  header?: string;
  action?: (event: MouseEvent<HTMLAnchorElement>) => void;
  disabled?: boolean;
};

export type DropdownContextProps = {
  size: Size4SM;
  disabled?: boolean;
  hideMenu: () => void;
};

export const dropdownContextDefaultValues: DropdownContextProps = {
  size: "md",
  disabled: false,
  hideMenu: () => {},
};
