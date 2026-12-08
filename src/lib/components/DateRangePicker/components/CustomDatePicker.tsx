import { useCallback, useContext, RefObject } from "react";
import { DateRangePickerContext } from "@/components/DateRangePicker/context/DateRangePickerProvider";
import { DateUtils } from "../../../../utils/dateUtils";
import Day from "@/components/DatePicker/components/DateSelector/Day/Day";
import { MIDDLE_OF_THE_MONTH, orderDatesAndPutTimes } from "@/components/DateRangePicker/helper";
import DaySelector from "@/components/DatePicker/components/DateSelector/Day/DaySelector";
import styles from "@/components/DateRangePicker/DateRangePicker.module.scss";

type Props = {
  order: number;
  daysRef?: RefObject<HTMLDivElement | null>;
};

const CustomDatePicker = (props: Props) => {
  const { order, daysRef } = props;
  const {
    size,
    locale,
    firstDayOfWeek,
    dateCouple: [startDate, endDate],
    today,
    months,
    setDateCouple,
    onDateChange,
    partialSelection,
    sliding,
    setSliding,
    setMonths,
    getDaysOfMonth,
  } = useContext(DateRangePickerContext);

  const isBuffer =
    order === 0 ? sliding !== "slideRight" : order === 3 ? sliding !== "slideLeft" : sliding === (order === 1 ? "slideLeft" : "slideRight");
  const onDateClick = useCallback(
    (date: Date) => {
      const updatedDates = partialSelection ? orderDatesAndPutTimes([partialSelection, date]) : [new Date(date), undefined];
      setDateCouple(updatedDates);
      onDateChange?.(updatedDates);
    },
    [onDateChange, partialSelection, setDateCouple],
  );

  const pickerDate = months[order][MIDDLE_OF_THE_MONTH];

  const renderDay = useCallback(
    (date: Date) => {
      const pickerMonth = pickerDate.getMonth();
      const isBetween = startDate && endDate && date > startDate && date < endDate;
      const isToday = DateUtils.areEqualDates(date, today) && date.getMonth() === pickerMonth;
      const pastOrFuture = date.getMonth() !== pickerMonth;

      const selectedStart = DateUtils.areEqualDates(date, startDate);
      const selectedEnd = DateUtils.areEqualDates(date, endDate);
      const selected = selectedStart || selectedEnd;
      const rangeAvailable = startDate && endDate;
      const selectDirection =
        rangeAvailable && selectedEnd !== selectedStart
          ? selectedStart && date < endDate
            ? "toRight"
            : selectedEnd && date > startDate
              ? "toLeft"
              : undefined
          : undefined;

      return (
        <Day
          date={date}
          selected={selected}
          selectDirection={selectDirection}
          partiallySelected={isBetween}
          key={date.getTime() + "_" + pickerMonth}
          today={isToday}
          invisible={pastOrFuture}
          onClick={onDateClick}
        />
      );
    },
    [endDate, onDateClick, pickerDate, startDate, today],
  );

  const onPrevClick = useCallback(() => {
    setSliding("slideRight");
    const month0 = getDaysOfMonth(DateUtils.getDateOfPrevMonth(months[0][15]));
    setTimeout(() => {
      setMonths([month0, months[0], months[1], months[2]]);
      setSliding(undefined);
    }, 300);
  }, [getDaysOfMonth, months, setMonths, setSliding]);

  const onNextClick = useCallback(() => {
    setSliding("slideLeft");
    const month3 = getDaysOfMonth(DateUtils.getDateOfNextMonth(months[3][MIDDLE_OF_THE_MONTH]));
    setTimeout(() => {
      setMonths([months[1], months[2], months[3], month3]);
      setSliding(undefined);
    }, 300);
  }, [getDaysOfMonth, months, setMonths, setSliding]);

  return (
    <DaySelector
      size={size}
      locale={locale}
      firstDayOfWeek={firstDayOfWeek}
      month={pickerDate.getMonth()}
      year={pickerDate.getFullYear()}
      disabledMonthYearClick
      daysRef={daysRef}
      renderDay={renderDay}
      dates={months[order]}
      // Only the visible calendars have arrows, none while sliding: previous on the first, next on the second (and on the
      // first where only one fits)
      onPrevClick={order === 1 && !sliding ? onPrevClick : undefined}
      onNextClick={(order === 1 || order === 2) && !sliding ? onNextClick : undefined}
      nextButtonClassName={order === 1 ? styles.compactNext : undefined}
      nonInteractive={isBuffer}
    />
  );
};

export default CustomDatePicker;
