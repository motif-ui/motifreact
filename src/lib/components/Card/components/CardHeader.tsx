"use client";

import styles from "../Card.module.scss";
import Avatar from "@/components/Avatar";
import IconButton from "@/components/IconButton";
import { sanitizeModuleClasses } from "../../../../utils/cssUtils";
import type { IconGlobalType, Variant } from "../../../types";
import ImageView from "@/components/ImageView";
import GlobalIconWrapper from "../../Motif/GlobalIconWrapper/GlobalIconWrapper";
import useCardActionDropdown from "../hooks/useCardActionDropdown";
import type { CardHeaderAction, CardVariant } from "../types";

type Props = {
  icon?: IconGlobalType;
  iconVariant?: Variant;
  avatarIcon?: IconGlobalType;
  avatarText?: string;
  title?: string;
  subtitle?: string;
  image?: string;
  imagePosition?: "left" | "right";
  action?: CardHeaderAction;
  variant: CardVariant;
};

const CardHeader = (props: Props) => {
  const { icon, iconVariant, avatarIcon, avatarText, action, image, imagePosition, subtitle, title, variant } = props;
  const { actionRef, dropdown } = useCardActionDropdown(action?.items);

  const isVisible = title || subtitle || avatarText || avatarIcon || icon || image || action;
  const iconButtonVariant = variant === "neutral" || variant === "secondary" ? variant : variant === "warning" ? "strong" : "negative";
  const headerClassName = sanitizeModuleClasses(styles, "header", image && imagePosition === "right" && "headerImageAlignRight");
  const headerIconClassName = sanitizeModuleClasses(styles, "headerIcon", iconVariant && `headerIcon-${iconVariant}`);

  const maybeContent = title || subtitle || avatarText || avatarIcon || icon || action;

  return (
    isVisible && (
      <div className={headerClassName} data-testid="cardHeader">
        {image && <ImageView solid src={image} aspectRatio={1} alt={title ?? subtitle ?? ""} />}
        {maybeContent && (
          <div className={styles.headerContainer}>
            {icon && <GlobalIconWrapper icon={icon} className={headerIconClassName} />}
            {avatarIcon && <Avatar icon={avatarIcon} size="lg" className={styles.avatar} />}
            {avatarText && <Avatar letters={avatarText} size="lg" className={styles.avatar} />}
            {(title || subtitle) && (
              <div className={styles.headerContent}>
                {title && <span className={styles.headerTitle}>{title}</span>}
                {subtitle && <span className={styles.headerSubtitle}>{subtitle}</span>}
              </div>
            )}
            {action && <IconButton ref={actionRef} name={action.icon} onClick={action.onClick} size="xxl" variant={iconButtonVariant} />}
          </div>
        )}
        {dropdown}
      </div>
    )
  );
};

export default CardHeader;
