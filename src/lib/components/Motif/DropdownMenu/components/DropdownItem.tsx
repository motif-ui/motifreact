import styles from "../DropdownMenu.module.scss";
import GlobalIconWrapper from "@/components/Motif/GlobalIconWrapper/GlobalIconWrapper";
import { MotifIcon } from "@/components/Motif/Icon";
import { sanitizeModuleClasses } from "../../../../../utils/cssUtils";
import { InternalDropdownItemProps } from "../types";

const DropdownItem = (props: InternalDropdownItemProps) => {
  const { label, icon, iconColor, disabled, selected, onClick, size, selectable } = props;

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
