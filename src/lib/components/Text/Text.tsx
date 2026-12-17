import { createElement } from "react";
import styles from "./Text.module.scss";
import { PropsWithRefAndChildren } from "../../types";
import { TextProps } from "./types";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { typeMappings } from "@/components/Text/constants";

const Text = (props: PropsWithRefAndChildren<TextProps, HTMLParagraphElement | HTMLSpanElement | HTMLHeadingElement>) => {
  const {
    type = "body",
    size = "md",
    weight,
    text,
    children,
    ref,
    style,
    className: classNames,
    italic,
    underline,
    center,
    tone,
    marginless,
    uppercase,
  } = usePropsWithThemeDefaults("Text", props);

  const Component = typeMappings[type === "heading" ? (`heading_${size}` as const) : type];
  const className = sanitizeModuleRootClasses(styles, classNames, [
    tone,
    type,
    size,
    `${type}-${size}`,
    weight,
    italic && "italic",
    underline && "underline",
    center && "center",
    marginless && "marginless",
    uppercase && "uppercase",
  ]);

  return createElement(Component, { ref, className, style }, text ?? children);
};

Text.displayName = "Text";
export default Text;
