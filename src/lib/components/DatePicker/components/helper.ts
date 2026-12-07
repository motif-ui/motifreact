import { DaysOfWeek } from "@/components/Motif/Pickers/types";
import { DateUtils } from "../../../../utils/dateUtils";
import { DatePickerMonthYear, DatePickerType, DatePickerValue, DatePickerValueMap } from "../types";

export const calculateYears = (from: number, to: number) => Array.from({ length: to - from }, (_, index) => from + index);

export const calculateWeeks = (year: number, month: number, firstDayOfWeek: DaysOfWeek) => {
  //get the first date object of the month
  const currentMonthFirstDate = new Date(year, month, 1 - firstDayOfWeek);
  //get the day number of the week of the first date of the month
  const currentMonthFirstDay = currentMonthFirstDate.getDay();
  // get the current month length
  const currentMonthLastDate = DateUtils.getNumberOfDaysInMonth(year, month);
  // day count in a week
  const dayCountInWeek = 7;
  // minimum week count to display
  const minWeekCount = 5;
  //determine if 6 or 5 weeks have to be displayed for this month
  const numberOfWeeksToDisplay =
    currentMonthFirstDay + currentMonthLastDate > dayCountInWeek * minWeekCount ? minWeekCount + 1 : minWeekCount;

  return Array.from({ length: numberOfWeeksToDisplay }, (_, indexR) => {
    const dayStartPosition = indexR * dayCountInWeek - currentMonthFirstDay;
    return Array.from({ length: dayCountInWeek }, (_, indexC) => new Date(year, month, dayStartPosition + indexC + 1));
  });
};

export const calculateWeeksFlat = (month: Date, firstDayOfWeek: DaysOfWeek) =>
  calculateWeeks(month.getFullYear(), month.getMonth(), firstDayOfWeek).flat();

/** The date a value of the picker type stands for: the first day of its month, of today's year when it has none. */
export const pickerValueToDate = <T extends DatePickerType>(value: DatePickerValue<T> | undefined, pickerType: T): Date | undefined => {
  if (!value) return undefined;
  if (value instanceof Date) return DateUtils.getDateTimeless(value);

  const { month = 0, year = DateUtils.getTodayTimeless().getFullYear() } = value as Partial<DatePickerMonthYear>;
  return pickerType === "date" ? undefined : new Date(year, month, 1);
};

/** The value of the picker type for a date: the date itself for "date", only the picked parts for the others. */
export const dateToPickerValue = <T extends DatePickerType>(date: Date | undefined, pickerType: T): DatePickerValue<T> | undefined => {
  if (!date) return undefined;

  const values: DatePickerValueMap = {
    date,
    month: { month: date.getMonth() },
    year: { year: date.getFullYear() },
    "month-year": { month: date.getMonth(), year: date.getFullYear() },
  };
  return values[pickerType];
};

/** Whether the two dates are the same value for the picker type, e.g. the same month for "month" whatever their years. */
export const isSamePickerValue = (date1: Date | undefined, date2: Date | undefined, pickerType: DatePickerType) => {
  if (!date1 || !date2) return false;

  const sameMonth = date1.getMonth() === date2.getMonth();
  const sameYear = date1.getFullYear() === date2.getFullYear();
  const isSame: Record<DatePickerType, boolean> = {
    date: date1.getTime() === date2.getTime(),
    month: sameMonth,
    year: sameYear,
    "month-year": sameMonth && sameYear,
  };
  return isSame[pickerType];
};
