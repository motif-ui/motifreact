import { Size5 } from "src/lib/types.ts";

export type TextProps = {
  text?: string;
  tone?: "softer" | "soft" | "normal" | "strong" | "stronger";
  type?: "body" | "heading" | "paragraph" | "display" | "caption";
  size?: Size5;
  weight?: "light" | "regular" | "medium" | "semibold" | "bold";
  marginless?: boolean;
  uppercase?: boolean;
} & TextDefaultableProps;

export type TextDefaultableProps = {
  italic?: boolean;
  underline?: boolean;
  center?: boolean;
};
