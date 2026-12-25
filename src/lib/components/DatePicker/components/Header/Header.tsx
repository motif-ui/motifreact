import styles from "../../DatePicker.module.scss";
import { MotifIcon } from "@/components/Motif/Icon";
import { Size4SM } from "../../../../types";
import HeaderButton from "@/components/DatePicker/components/Header/HeaderButton";
import { sanitizeModuleClassesWithOptions } from "src/utils/cssUtils.ts";

type Props = {
  month?: string;
  yearLabel?: string;
  onPrevClick?: () => void;
  onNextClick?: () => void;
  disableButtons?: boolean;
  size: Size4SM;
  nextButtonClassName?: string;
};

const Header = (props: Props) => {
  const { month, yearLabel, onPrevClick, onNextClick, disableButtons, size, nextButtonClassName } = props;
  const nextButtonClassNames = sanitizeModuleClassesWithOptions(styles, { externalClasses: [nextButtonClassName] }, "arrowButton");

  return (
    <div className={styles.header}>
      {onPrevClick && (
        <button className={styles.arrowButton} onClick={onPrevClick} type="button">
          <MotifIcon name="arrow_back" size={size} />
        </button>
      )}
      <div className={styles.headerMonthYearButtonContainer}>
        {month && <HeaderButton label={month} nextTab="month" previousTab="day" disabled={disableButtons} />}
        {yearLabel && <HeaderButton label={yearLabel} nextTab="year" previousTab={month ? "day" : "month"} disabled={disableButtons} />}
      </div>
      {onNextClick && (
        <button className={nextButtonClassNames} onClick={onNextClick} type="button">
          <MotifIcon name="arrow_forward" size={size} />
        </button>
      )}
    </div>
  );
};

export default Header;
