import type { IconGlobalType } from "../../types";
import type { MouseEvent } from "react";
import { Dispatch, SetStateAction, ReactNode } from "react";
import { Size3, VariantV2 } from "../../types";

export type MenuListType = "solid" | "underline" | "textOnly";

// The menu's surface: none is the plain menu; primary, secondary and accent fill it; opposite flips its color scheme
export type MenuListVariant = "primary" | "secondary" | "accent" | "opposite";

export type MenuListProps = {
  /**
   * ```
   * {
   *   label: string;
   *   icon: IconGlobalType;
   *   active?: boolean;
   *   disabled?: boolean;
   *   href?: string;
   *   action?: (event: MouseEvent) => void;
   *   targetBlank?: boolean;
   *   chip?: { label: string; variant?: VariantV2 };
   *   items?: SubMenuItemProps[];
   *   divider?: boolean;
   * }
   *
   * SubMenuItemProps: {
   *   label: string;
   *   active?: boolean;
   *   disabled?: boolean;
   *   href?: string;
   *   action?: (event: MouseEvent) => void;
   *   targetBlank?: boolean;
   *   chip?: { label: string; variant?: VariantV2 };
   *   items?: SubMenuItemProps[];
   *   divider?: boolean;
   * }
   * ```
   */
  items: MainMenuItemProps[];
  logo?: string;
  footer?: ReactNode;
  collapsed?: boolean; // controlled - for controlling from outside
  onCollapsedChange?: (collapsed: boolean) => void;
} & MenuListDefaultableProps;

export type MenuListDefaultableProps = {
  type?: MenuListType;
  variant?: MenuListVariant;
  enableCollapseButton?: boolean;
  size?: Size3;
  defaultCollapsed?: boolean; // uncontrolled - for the initial state
};

export type SubMenuProps = {
  parentMenuId: string;
  level: number;
  items: SubMenuItemProps[];
  menuItemRenderer: (props: MenuItemCommonProps) => ReactNode;
};

export type MenuListContextProps = {
  type: MenuListType;
  variant?: MenuListVariant;
  collapsed?: boolean;
  toggle: () => void;
  openSubmenus: string[];
  setOpenSubmenus: Dispatch<SetStateAction<string[]>>;
};

export const menuListContextDefaultValues: MenuListContextProps = {
  type: "solid",
  toggle: () => {},
  openSubmenus: [],
  setOpenSubmenus: () => {},
};

export type MenuItemCommonProps = {
  label: string;
  icon?: IconGlobalType;
  disabled?: boolean;
  href?: string;
  action?: (event: MouseEvent<HTMLAnchorElement>) => void;
  targetBlank?: boolean;
  items?: SubMenuItemProps[];
  id: string;
  level: number;
  active?: boolean;
  subMenuRenderer?: (props: SubMenuProps) => ReactNode;
  chip?: { label: string; variant?: VariantV2 };
  divider?: boolean;
};

export type MainMenuProps = {
  items: MainMenuItemProps[];
  logo?: string;
  footer?: ReactNode;
  enableCollapseButton?: boolean;
  size?: Size3;
};

export type MainMenuItemProps = Omit<MenuItemCommonProps, "level" | "id"> & {
  icon: IconGlobalType;
};

export type SubMenuItemProps = Omit<MenuItemCommonProps, "level" | "icon" | "id">;
