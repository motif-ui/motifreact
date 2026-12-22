import type { MouseEvent } from "react";
import type { IconGlobalType, Size4SM, Variant } from "../../../types";
import type useAnchoredOverlay from "../../../hooks/useAnchoredOverlay";

export type DropdownMenuSpacing = "withGap" | "withSmallGap" | "callout" | "noSpace" | "attached";

export type DropdownMenuOverlay = Pick<
  ReturnType<typeof useAnchoredOverlay<HTMLDivElement>>,
  "attached" | "placement" | "style" | "overlayRef" | "insideProps"
>;

export type InternalDropdownMenuProps = {
  overlay: DropdownMenuOverlay;
  size: Size4SM;
  /**
   * withGap: a gap from the anchor; callout: the gap and a caret pointing to the anchor; noSpace: next to the anchor.
   * These are as wide as their items. withSmallGap: a narrow gap under a field, as wide as it; attached: as wide as the
   * anchor and joined to it, like a field's list.
   */
  spacing: DropdownMenuSpacing;
  caretPosition?: "end" | "center";
  /** The items are options to choose from, so the list is a listbox and its items are options */
  selectable?: boolean;
  listId?: string;
  noDataText?: string;
};

export type InternalDropdownItemProps = {
  label?: string;
  icon?: IconGlobalType;
  iconColor?: string;
  disabled?: boolean;
  selected?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
};

export type InternalDropdownHeaderProps = {
  label: string;
};

export type InternalDropdownButtonProps = {
  size: Size4SM;
  shape: "solid" | "textOnly";
  variant: Variant;
  pill?: boolean;
  label?: string;
  icon?: IconGlobalType;
  removeCaret?: boolean;
  open?: boolean;
  disabled?: boolean;
};

export type DropdownMenuContextProps = {
  size: Size4SM;
  selectable?: boolean;
};
