import { Size4SM } from "../../types";
import { DaysOfWeek, PickerPropsCommon } from "../Motif/Pickers/types";
import { DateUtils } from "../../../utils/dateUtils";

/** What the picker picks: a day, a month, a year, or a month of a year. */
export type DatePickerType = "date" | "month" | "year" | "month-year";

/** A month of no particular year: 0 for January, 11 for December. */
export type DatePickerMonth = { month: number };

export type DatePickerYear = { year: number };

/** A month of a year: month is 0 for January, 11 for December. */
export type DatePickerMonthYear = { month: number; year: number };

export type DatePickerValueMap = {
  date: Date;
  month: DatePickerMonth;
  year: DatePickerYear;
  "month-year": DatePickerMonthYear;
};

/** The value of a picker of the given type: a Date for "date", an object with only the picked parts for the others. */
export type DatePickerValue<T extends DatePickerType = DatePickerType> = DatePickerValueMap[T];

export type DatePickerProps<T extends DatePickerType = "date"> = {
  /** Sets what is picked, and so the type of value, onOkClick and onDateChange. */
  pickerType?: T;
  value?: DatePickerValue<T>;
  onOkClick?: (value?: DatePickerValue<T>) => void;
  onClearClick?: () => void;
  onDateChange?: (value?: DatePickerValue<T>) => void;
  onPickerChange?: (picker: DatePickerPickerType) => void;
} & DatePickerDefaultableProps;

export type DatePickerDefaultableProps = {
  /**
   * ```
   * {
   *   // Full month names
   *   months: string[];
   *
   *   // 3 letters
   *   monthsShort: string[];
   *
   *   // 2 letters
   *   weekDays: string[];
   *
   * }
   * ```
   */
  locale?: DatePickerLocale;
  removeActionButtons?: boolean;
  firstDayOfWeek?: DaysOfWeek;
} & PickerPropsCommon;

// The provider works on dates in every picker type: DatePicker turns its value into a date and the picked date back into a value
export type DatePickerProviderProps = {
  size: Size4SM;
  value: Date | undefined;
  locale: DatePickerLocale;
  fluid: boolean;
  onDateChange?: (date?: Date) => void;
  onPickerChange?: (picker: DatePickerPickerType) => void;
  onClearClick?: () => void;
  firstDayOfWeek: DaysOfWeek;
  pickerType?: DatePickerType;
};

export type DatePickerPickerType = "day" | "month" | "year";

export type DatePickerContextProps = {
  size: Size4SM;
  firstDayOfWeek: DaysOfWeek;
  locale: DatePickerLocale;
  pickerDate: Date; // The date that is used to hold the values when choosing temporary values like months or years.
  picker: DatePickerPickerType;
  selectedDate?: Date;
  previousTab: "day" | "month";
  fluid: boolean;
  today: Date;
  clearDatePicker: () => void;
  setPickerDate: (date: Date) => void;
  // Selects the date, and calls onDateChange when the picked value changes
  selectDate: (date: Date) => void;
  setPicker: (picker: DatePickerPickerType) => void;
  onYearMonthTabSelected: (nextTab: "month" | "year", previousTab: "day" | "month") => void;
  onPickerChange?: (picker: DatePickerPickerType) => void;
  pickerType: DatePickerType;
};

export type DatePickerLocale = {
  months: string[];
  monthsShort: string[];
  weekDays: string[];
};

export const datePickerContextDefaultValues: DatePickerContextProps = {
  size: "md",
  pickerDate: DateUtils.getTodayTimeless(),
  picker: "day",
  previousTab: "day",
  clearDatePicker: () => {},
  setPickerDate: () => {},
  onYearMonthTabSelected: () => {},
  fluid: false,
  today: DateUtils.getTodayTimeless(),
  selectDate: () => {},
  setPicker: () => {},
  firstDayOfWeek: 1,
  locale: {
    months: [],
    monthsShort: [],
    weekDays: [],
  },
  pickerType: "date",
};
