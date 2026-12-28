import type { IconGlobalType, Size4SM, Variant } from "../../types";

export type ChipProps = {
  label: string;
  icon?: IconGlobalType;
  variant?: Variant;
  closable?: boolean;
  onClose?: () => void;
} & ChipDefaultableProps;

export type ChipDefaultableProps = {
  shape?: "solid" | "outline";
  size?: Size4SM;
  pill?: boolean;
};
