import styles from "../Dropdown.module.scss";
import GlobalIconWrapper from "../../Motif/GlobalIconWrapper/GlobalIconWrapper";
import { MotifIcon } from "@/components/Motif/Icon";
import { useContext } from "react";
import type { CSSProperties, Ref } from "react";
import type { IconGlobalType } from "../../../types";
import { DropdownContext } from "@/components/Dropdown/context/DropdownContext";

type Props = {
  label?: string;
  icon?: IconGlobalType;
  removeCaret?: boolean;
  ref?: Ref<HTMLButtonElement>;
  className?: string;
  style?: CSSProperties;
};

const DropdownButton = (props: Props) => {
  const { label, icon, removeCaret, ref, className, style } = props;
  const { size, disabled } = useContext(DropdownContext);

  return (
    <button className={className} style={style} {...(disabled && { disabled })} type="button" ref={ref} data-testid="dropdown-button">
      {icon && <GlobalIconWrapper icon={icon} className={styles.icon} size={size} />}
      {label && <span>{label}</span>}
      {!removeCaret && <MotifIcon name="arrow_drop_down" className={styles.arrowIcon} size={size} />}
    </button>
  );
};

export default DropdownButton;
