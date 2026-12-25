import type { ReactNode } from "react";
import type { IconGlobalType } from "../../types";
import { Size3 } from "../../types";

export type PanelProps = {
  title?: string;
  subtitle?: string;
  titleIcon?: IconGlobalType;
  titleAddon?: ReactNode;
} & PanelDefaultableProps;

export type PanelDefaultableProps = {
  type?: "default" | "solid" | "elevated";
  bordered?: boolean;
  enableDivider?: boolean;
  titleSize?: Size3;
  lean?: boolean;
};
