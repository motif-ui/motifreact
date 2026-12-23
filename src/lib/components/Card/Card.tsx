import styles from "./Card.module.scss";
import CardHeader from "@/components/Card/components/CardHeader";
import CardContent from "@/components/Card/components/CardContent";
import CardActions from "@/components/Card/components/CardActions";
import { PropsWithRefAndChildren } from "../../types";
import { CardProps } from "./types";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";

const Card = (props: PropsWithRefAndChildren<CardProps, HTMLDivElement>) => {
  const {
    outlined,
    elevated,
    filled,
    avatarText,
    contentText,
    contentAlternateButton,
    contentActionButton,
    contentActionLink,
    action,
    contentSubtitle,
    subtitle,
    contentTitle,
    title,
    contentImage,
    contentLink,
    image,
    imagePosition = "left",
    buttonsPosition = "right",
    icon,
    iconVariant,
    avatarIcon,
    buttons,
    variant,
    children,
    className,
    style,
    ref,
  } = usePropsWithThemeDefaults("Card", props);

  const classNames = sanitizeModuleRootClasses(styles, className, [
    variant,
    outlined && "outlined",
    elevated && "elevated",
    filled && "filled",
  ]);

  return (
    <div className={classNames} ref={ref} style={style}>
      <CardHeader
        title={title}
        subtitle={subtitle}
        avatarText={avatarText}
        icon={icon}
        iconVariant={iconVariant}
        avatarIcon={avatarIcon}
        imagePosition={imagePosition}
        image={image}
        action={action}
        variant={variant}
        filled={filled}
      />
      <CardContent text={contentText} title={contentTitle} subtitle={contentSubtitle} image={contentImage} link={contentLink}>
        {children}
      </CardContent>
      <CardActions
        actionButton={contentActionButton}
        alternateButton={contentAlternateButton}
        buttons={buttons}
        actionLink={contentActionLink}
        buttonsPosition={buttonsPosition}
        variant={variant}
        filled={filled}
      />
    </div>
  );
};

Card.displayName = "Card";
export default Card;
