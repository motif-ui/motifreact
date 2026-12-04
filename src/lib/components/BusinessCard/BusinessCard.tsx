import styles from "./BusinessCard.module.scss";
import GlobalIconWrapper from "../Motif/GlobalIconWrapper/GlobalIconWrapper";
import Avatar from "@/components/Avatar";
import IconButton from "@/components/IconButton";
import Link from "@/components/Link";
import type { KeyboardEvent, MouseEvent } from "react";
import { PropsWithRef } from "../../types";
import { BusinessCardProps } from "./types";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";

const BusinessCard = (props: PropsWithRef<BusinessCardProps, HTMLDivElement>) => {
  const {
    solid,
    elevated,
    outline,
    title,
    description,
    link,
    image,
    icon,
    position = "center",
    onClick,
    iconButton,
    variant = "neutral",
    ref,
    className,
    style,
  } = usePropsWithThemeDefaults("BusinessCard", props);

  const classNames = sanitizeModuleRootClasses(styles, className, [
    variant,
    position,
    solid && "solid",
    elevated && "elevated",
    outline && "outline",
    onClick && "clickable",
  ]);

  // The link and the icon button are actions of their own: their clicks do not reach the card's onClick
  const stopPropagation = (event: MouseEvent) => event.stopPropagation();

  // Like a native button: Enter clicks on key down, Space on key up (its key down only stops the page from scrolling)
  const isOwnKey = (event: KeyboardEvent<HTMLDivElement>, key: string) => event.target === event.currentTarget && event.key === key;
  const keyDownHandler = (event: KeyboardEvent<HTMLDivElement>) => {
    isOwnKey(event, " ") && event.preventDefault();
    isOwnKey(event, "Enter") && event.currentTarget.click();
  };
  const keyUpHandler = (event: KeyboardEvent<HTMLDivElement>) => isOwnKey(event, " ") && event.currentTarget.click();

  return (
    <div
      className={classNames}
      ref={ref}
      onClick={onClick}
      style={style}
      {...(onClick && {
        tabIndex: 0,
        onKeyDown: keyDownHandler,
        onKeyUp: keyUpHandler,
        // A link or an icon button inside would nest interactive elements in a button
        ...(!link && !iconButton && { role: "button" }),
      })}
    >
      {image && <Avatar image={image} size="xxl" />}
      {icon && <GlobalIconWrapper icon={icon} className={styles.icon} />}
      <div className={styles.textWrapper}>
        {title && <span className={styles.title}>{title}</span>}
        {description && <span className={styles.description}>{description}</span>}
      </div>
      {link && <Link label={link.text} url={link.href} targetBlank={link.targetBlank} onClick={stopPropagation} className={styles.link} />}
      {iconButton && (
        <IconButton
          name={iconButton.icon}
          onClick={event => {
            stopPropagation(event);
            iconButton.onClick(event);
          }}
          size="xxl"
          className={styles.iconButton}
        />
      )}
    </div>
  );
};

BusinessCard.displayName = "BusinessCard";
export default BusinessCard;
