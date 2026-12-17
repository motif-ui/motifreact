import styles from "./Dropdown.module.scss";
import GlobalIconWrapper from "@/components/Motif/GlobalIconWrapper/GlobalIconWrapper";
import { MotifIcon } from "@/components/Motif/Icon";
import { sanitizeModuleRootClasses } from "../../../../../utils/cssUtils";
import { InternalDropdownButtonProps } from "../types";
import { PropsWithRef } from "../../../../types";

const DropdownButton = (props: PropsWithRef<InternalDropdownButtonProps, HTMLButtonElement>) => {
  const { size, shape, variant, pill, label, icon, removeCaret, open, disabled, ref, className, style } = props;
  const classNames = sanitizeModuleRootClasses(styles, className, [size, shape, variant, open && "open", pill && "pill"]);

  return (
    <button className={classNames} style={style} {...(disabled && { disabled })} type="button" ref={ref} data-testid="dropdown-button">
      {icon && <GlobalIconWrapper icon={icon} className={styles.icon} size={size} />}
      {label && <span>{label}</span>}
      {!removeCaret && <MotifIcon name="arrow_drop_down" className={styles.arrowIcon} size={size} />}
    </button>
  );
};

export default DropdownButton;
