"use client";

import { ReactElement, RefObject } from "react";
import styles from "../../../DatePickerBaseline.module.scss";
import { DayProps } from "./Day";
import { Size4SM } from "src/lib/types";
import { DatePickerLocale } from "../../../types";
import { DaysOfWeek } from "../../../../Pickers/types";
import Header from "../../Header/Header";
import WeekDays from "./WeekDays";

type Props = {
  size: Size4SM;
  locale: DatePickerLocale;
  firstDayOfWeek: DaysOfWeek;
  month: number;
  year: number;
  onPrevClick?: () => void;
  onNextClick?: () => void;
  disabledMonthYearClick?: boolean;
  daysRef?: RefObject<HTMLDivElement | null>;
  dates: Date[];
  renderDay: (date: Date) => ReactElement<DayProps>;
  nonInteractive?: boolean;
};

const DaySelector = (props: Props) => {
  const {
    size,
    locale,
    firstDayOfWeek,
    month,
    year,
    onPrevClick,
    onNextClick,
    disabledMonthYearClick,
    daysRef,
    dates,
    renderDay,
    nonInteractive,
  } = props;

  return (
    <div className={`${styles.daySelector} ${styles[size]}`} inert={nonInteractive}>
      <Header
        month={locale.months[month]}
        year={year.toString()}
        onPrevClick={onPrevClick}
        onNextClick={onNextClick}
        disableButtons={disabledMonthYearClick}
        size={size}
      />
      <WeekDays locale={locale} firstDayOfWeek={firstDayOfWeek} />
      <div className={styles.days} ref={daysRef} data-testid="DatePickerDayContainer">
        {dates.map(renderDay)}
      </div>
    </div>
  );
};

export default DaySelector;
