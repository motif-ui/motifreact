import styles from "./BusinessCard.module.scss";
import GlobalIconWrapper from "../Motif/GlobalIconWrapper/GlobalIconWrapper";
import Avatar from "@/components/Avatar";
import IconButton from "@/components/IconButton";
import Link from "@/components/Link";
import type { KeyboardEvent } from "react";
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

  // A key press on the card itself clicks it, so onClick gets the same mouse event as a pointer click
  const keyDownHandler = (event: KeyboardEvent<HTMLDivElement>) => {
    const isActivation = event.target === event.currentTarget && (event.key === "Enter" || event.key === " ");
    isActivation && event.preventDefault();
    isActivation && event.currentTarget.click();
  };

  return (
    <div
      className={classNames}
      ref={ref}
      onClick={onClick}
      style={style}
      {...(onClick && {
        tabIndex: 0,
        onKeyDown: keyDownHandler,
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
      {link && <Link label={link.text} url={link.href} targetBlank={link.targetBlank} className={styles.link} />}
      {iconButton && <IconButton name={iconButton.icon} onClick={iconButton.onClick} size="xxl" className={styles.iconButton} />}
    </div>
  );
};

BusinessCard.displayName = "BusinessCard";
export default BusinessCard;
