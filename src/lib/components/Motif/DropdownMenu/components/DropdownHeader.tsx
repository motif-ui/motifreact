import styles from "../DropdownMenu.module.scss";
import { sanitizeModuleClasses } from "../../../../../utils/cssUtils";
import { InternalDropdownHeaderProps } from "../types";

const DropdownHeader = ({ label }: InternalDropdownHeaderProps) => (
  <li>
    <span className={sanitizeModuleClasses(styles, "item", "header")}>
      <span className={styles.label}>{label}</span>
    </span>
  </li>
);

export default DropdownHeader;
