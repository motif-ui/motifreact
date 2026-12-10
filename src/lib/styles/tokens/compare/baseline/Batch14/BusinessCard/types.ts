import type { IconGlobalType, Variant } from "src/lib/types";
import type { MouseEvent } from "react";

export type BusinessCardProps = {
  title?: string;
  description?: string;
  onClick?: (event: MouseEvent<HTMLDivElement>) => void;
  link?: {
    text?: string;
    href: string;
    targetBlank?: boolean;
  };
  iconButton?: {
    icon: IconGlobalType;
    onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  };
  image?: string;
  icon?: IconGlobalType;
} & BusinessCardDefaultableProps;

export type BusinessCardDefaultableProps = {
  solid?: boolean;
  elevated?: boolean;
  outline?: boolean;
  position?: "left" | "right" | "center";
  variant?: "neutral" | Variant;
};
