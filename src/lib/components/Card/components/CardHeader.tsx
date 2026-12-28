import styles from "../Card.module.scss";
import Avatar from "@/components/Avatar";
import { sanitizeModuleClasses } from "../../../../utils/cssUtils";
import type { IconGlobalType, Variant } from "../../../types";
import ImageView from "@/components/ImageView";
import GlobalIconWrapper from "../../Motif/GlobalIconWrapper/GlobalIconWrapper";
import type { CardHeaderActionProps } from "../types";
import CardHeaderAction from "./CardHeaderAction";

type Props = {
  icon?: IconGlobalType;
  iconVariant?: Variant;
  avatarIcon?: IconGlobalType;
  avatarText?: string;
  title?: string;
  subtitle?: string;
  image?: string;
  imagePosition?: "left" | "right";
  variant?: Variant;
  filled?: boolean;
  action?: CardHeaderActionProps;
};

const CardHeader = (props: Props) => {
  const { icon, iconVariant, avatarIcon, avatarText, action, image, imagePosition, subtitle, title, variant, filled } = props;

  // A solid header shows the default Avatar; on a plain, neutral or filled card's header that would blend in, so it takes primary
  const avatarVariant = !variant || variant === "neutral" || filled ? "primary" : undefined;
  const isVisible = title || subtitle || avatarText || avatarIcon || icon || image || action;
  const headerClassName = sanitizeModuleClasses(styles, "header", image && imagePosition === "right" && "headerImageAlignRight");
  const headerIconClassName = sanitizeModuleClasses(styles, "headerIcon", iconVariant && `headerIcon-${iconVariant}`);

  const maybeContent = title || subtitle || avatarText || avatarIcon || icon || action;

  return (
    isVisible && (
      <div className={headerClassName} data-testid="cardHeader">
        {image && <ImageView solid src={image} aspectRatio={1} scaleType="fillKeepAspectRatio" alt={title ?? subtitle ?? ""} />}
        {maybeContent && (
          <div className={styles.headerContainer}>
            {icon && <GlobalIconWrapper icon={icon} className={headerIconClassName} />}
            {avatarIcon && <Avatar icon={avatarIcon} size="lg" variant={avatarVariant} />}
            {avatarText && <Avatar letters={avatarText} size="lg" variant={avatarVariant} />}
            {(title || subtitle) && (
              <div className={styles.headerContent}>
                {title && <span className={styles.headerTitle}>{title}</span>}
                {subtitle && <span className={styles.headerSubtitle}>{subtitle}</span>}
              </div>
            )}
            {action && <CardHeaderAction action={action} />}
          </div>
        )}
      </div>
    )
  );
};

export default CardHeader;
