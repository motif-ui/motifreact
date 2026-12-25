import GlobalIconWrapper from "../../Motif/GlobalIconWrapper/GlobalIconWrapper";
import styles from "../Panel.module.scss";
import { memo, type ReactNode } from "react";
import type { Size3, IconGlobalType } from "../../../types";
import { sanitizeModuleClasses } from "../../../../utils/cssUtils";

type Props = {
  title?: string;
  subtitle?: string;
  size?: Size3;
  icon?: IconGlobalType;
  addon?: ReactNode;
  enableDivider?: boolean;
};

const PanelTitle = memo((props: Props) => {
  const { title, subtitle, size = "md", icon, addon, enableDivider } = props;

  const classNames = sanitizeModuleClasses(styles, "header", size, enableDivider && "divider");

  return (
    <div className={classNames}>
      <div className={styles.headerMain}>
        {icon && <GlobalIconWrapper icon={icon} className={styles.headerIcon} size={size} />}
        <div className={styles.headerContent}>
          {title && <h3 className={styles.headerTitle}>{title}</h3>}
          {subtitle && <span className={styles.headerSubtitle}>{subtitle}</span>}
        </div>
      </div>
      {addon}
    </div>
  );
});

PanelTitle.displayName = "PanelTitle";
export default PanelTitle;
