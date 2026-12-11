"use client";

import { ReactElement, RefObject } from "react";
import styles from "../../../DatePicker.module.scss";
import { DayProps } from "@/components/DatePicker/components/DateSelector/Day/Day";
import { Size4SM } from "../../../../../types";
import { DatePickerLocale } from "@/components/DatePicker/types";
import { DaysOfWeek } from "@/components/Motif/Pickers/types";
import Header from "@/components/DatePicker/components/Header/Header";
import WeekDays from "@/components/DatePicker/components/DateSelector/Day/WeekDays";

type Props = {
  size: Size4SM;
  locale: DatePickerLocale;
  firstDayOfWeek: DaysOfWeek;
  month: number;
  year: number;
  onPrevClick?: () => void;
  onNextClick?: () => void;
  nextButtonClassName?: string;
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
    nextButtonClassName,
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
        yearLabel={year.toString()}
        onPrevClick={onPrevClick}
        onNextClick={onNextClick}
        nextButtonClassName={nextButtonClassName}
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
