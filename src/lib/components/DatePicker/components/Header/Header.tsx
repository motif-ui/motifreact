import styles from "../../DatePicker.module.scss";
import { MotifIcon } from "@/components/Motif/Icon";
import { Size4SM } from "../../../../types";
import HeaderButton from "@/components/DatePicker/components/Header/HeaderButton";
import { sanitizeModuleClassesWithOptions } from "src/utils/cssUtils.ts";

type Props = {
  month?: string;
  year?: string;
  onPrevClick?: () => void;
  onNextClick?: () => void;
  disableButtons?: boolean;
  size: Size4SM;
  // An extra class on the next button (DateRangePicker shows it only on small screens)
  nextButtonClassName?: string;
};

const Header = (props: Props) => {
  const { month, year, onPrevClick, onNextClick, disableButtons, size, nextButtonClassName } = props;

  return (
    <div className={styles.header}>
      {onPrevClick && (
        <button className={styles.arrowButton} onClick={onPrevClick} type="button">
          <MotifIcon name="arrow_back" size={size} />
        </button>
      )}
      <div className={styles.headerMonthYearButtonContainer}>
        {month && <HeaderButton label={month} nextTab="month" previousTab="day" disabled={disableButtons} />}
        {year && <HeaderButton label={year} nextTab="year" previousTab={month ? "day" : "month"} disabled={disableButtons} />}
      </div>
      {onNextClick && (
        <button
          className={sanitizeModuleClassesWithOptions(styles, { externalClasses: [nextButtonClassName] }, "arrowButton")}
          onClick={onNextClick}
          type="button"
        >
          <MotifIcon name="arrow_forward" size={size} />
        </button>
      )}
    </div>
  );
};

export default Header;
