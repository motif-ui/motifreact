import styles from "./Link.module.scss";
import GlobalIconWrapper from "../Motif/GlobalIconWrapper/GlobalIconWrapper";
import { PropsWithRef } from "../../types";
import { MotifIcon } from "@/components/Motif/Icon";
import { LinkProps } from "../Link/types";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";

const Link = (props: PropsWithRef<LinkProps, HTMLAnchorElement>) => {
  const {
    label,
    disabled,
    url,
    external,
    targetBlank,
    size = "md",
    icon,
    iconPosition = "right",
    underline,
    onClick,
    className,
    style,
    ref,
  } = usePropsWithThemeDefaults("Link", props);

  const classNames = sanitizeModuleRootClasses(styles, className, [
    size,
    disabled && "disabled",
    underline && "underline",
    iconPosition === "right" ? "rightIcon" : "leftIcon",
  ]);

  return (
    (label || url) && (
      <a
        // Without href a disabled link takes no focus and cannot be followed; role keeps it a link for screen readers
        href={disabled ? undefined : url}
        role={disabled ? "link" : undefined}
        aria-disabled={disabled || undefined}
        data-testid="linkComponent"
        className={classNames}
        onClick={disabled ? undefined : onClick}
        target={targetBlank ? "_blank" : "_self"}
        rel={targetBlank ? "noopener noreferrer" : ""}
        ref={ref}
        style={style}
      >
        {external ? <MotifIcon name="external" size={size} /> : icon ? <GlobalIconWrapper icon={icon} size={size} /> : null}
        <span className={styles.label}>{label || url}</span>
      </a>
    )
  );
};

Link.displayName = "Link";
export default Link;
