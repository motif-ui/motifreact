import type { MouseEvent } from "react";
import { ReactElement } from "react";
import Button from "@/components/Button/Button";
import styles from "../Card.module.scss";
import GlobalIconWrapper from "@/components/Motif/GlobalIconWrapper/GlobalIconWrapper";
import { ButtonProps } from "@/components/Button/types";
import { LinkProps } from "../../Link/types";
import { IconButtonProps } from "../../IconButton/types";
import type { IconGlobalType, VariantV2 } from "../../../types";
import Link from "@/components/Link";
import { sanitizeModuleClasses } from "../../../../utils/cssUtils";
import { CardActionButtonPosition } from "../types";

type Props = {
  actionButton?: { text: string; onClick: (event: MouseEvent<HTMLButtonElement>) => void };
  alternateButton?: { text: string; onClick: (event: MouseEvent<HTMLButtonElement>) => void };
  actionLink?: { text: string; href: string; icon?: IconGlobalType; targetBlank?: boolean };
  buttons?: ReactElement<ButtonProps | LinkProps | IconButtonProps>[];
  buttonsPosition?: CardActionButtonPosition;
  variant?: VariantV2;
};

const CardActions = (props: Props) => {
  const { alternateButton, buttons, actionButton, actionLink, buttonsPosition, variant } = props;

  const isVisible = actionButton || alternateButton || buttons?.length || actionLink;
  const classNames = sanitizeModuleClasses(styles, "actionsContainer", `actions-${buttonsPosition}`);

  return (
    isVisible && (
      <div className={classNames} data-testid="cardActions">
        {actionButton && <Button pill onClick={actionButton.onClick} variant={variant ?? "primary"} label={actionButton.text} />}
        {alternateButton && (
          <Button pill onClick={alternateButton.onClick} shape="outline" variant={variant ?? "neutral"} label={alternateButton.text} />
        )}
        {buttons?.map(btn => btn)}
        {actionLink && (
          <Link
            label={actionLink.text}
            icon={actionLink.icon && <GlobalIconWrapper icon={actionLink.icon} />}
            url={actionLink.href}
            targetBlank={actionLink.targetBlank}
          />
        )}
      </div>
    )
  );
};

export default CardActions;
