import styles from "./CardBaseline.module.scss";
import CardHeader from "./components/CardHeader";
import CardContent from "./components/CardContent";
import CardActions from "./components/CardActions";
import { PropsWithRefAndChildren } from "src/lib/types";
import { CardProps } from "./types";
import { sanitizeModuleRootClasses } from "src/utils/cssUtils";
import usePropsWithThemeDefaults from "src/lib/motif/hooks/usePropsWithThemeDefaults";

const Card = (props: PropsWithRefAndChildren<CardProps, HTMLDivElement>) => {
  const {
    outlined,
    elevated,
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
    variant = "secondary",
    children,
    className,
    style,
    ref,
  } = usePropsWithThemeDefaults("Card", props);

  const classNames = sanitizeModuleRootClasses(styles, className, [variant, outlined && "outlined", elevated && "elevated"]);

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
      />
    </div>
  );
};

Card.displayName = "Card";
export default Card;
