import styles from "../DropdownMenu.module.scss";
import { useContext } from "react";
import GlobalIconWrapper from "@/components/Motif/GlobalIconWrapper/GlobalIconWrapper";
import { MotifIcon } from "@/components/Motif/Icon";
import { sanitizeModuleClasses } from "../../../../../utils/cssUtils";
import { DropdownMenuContext } from "../DropdownMenuContext";
import { InternalDropdownItemProps } from "../types";

const DropdownItem = (props: InternalDropdownItemProps) => {
  const { label, icon, iconColor, disabled, selected, onClick } = props;
  const { size, selectable } = useContext(DropdownMenuContext);

  return (
    <li {...(selectable && { role: "option", "aria-selected": !!selected })}>
      <button
        type="button"
        className={sanitizeModuleClasses(styles, "item", "action", selected && "selected")}
        disabled={disabled}
        onClick={onClick}
      >
        {icon && <GlobalIconWrapper icon={icon} size={size} className={styles.icon} style={{ color: iconColor }} />}
        {label && <span className={styles.label}>{label}</span>}
        {selected && <MotifIcon name="check" size={size} />}
      </button>
    </li>
  );
};

export default DropdownItem;
