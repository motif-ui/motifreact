import { Size4SM } from "../../types";
import { DaysOfWeek, PickerPropsCommon } from "../Motif/Pickers/types";
import { DateUtils } from "../../../utils/dateUtils";

export type DatePickerType = "date" | "month" | "year" | "month-year";

export type DatePickerValueMap = {
  date: Date;
  month: number;
  year: number;
  "month-year": { month: number; year: number };
};

export type DatePickerProps<T extends DatePickerType = "date"> = {
  value?: DatePickerValueMap[T];
  onOkClick?: (date?: DatePickerValueMap[T]) => void;
  onClearClick?: () => void;
  onDateChange?: (date?: DatePickerValueMap[T]) => void;
  onPickerChange?: (picker: DatePickerPickerType) => void;
  pickerType?: T;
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
   * }
   * ```
   */
  locale?: DatePickerLocale;
  removeActionButtons?: boolean;
  firstDayOfWeek?: DaysOfWeek;
} & PickerPropsCommon;

export type DatePickerProviderProps<T extends DatePickerType = "date"> = {
  size: Size4SM;
  value?: DatePickerValueMap[T];
  locale: DatePickerLocale;
  fluid: boolean;
  onDateChange?: (date?: DatePickerValueMap[T]) => void;
  onPickerChange?: (picker: DatePickerPickerType) => void;
  onClearClick?: () => void;
  firstDayOfWeek: DaysOfWeek;
  onOkClick?: (date?: DatePickerValueMap[T]) => void;
  pickerType: T;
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
  setSelectedDate: (date?: Date) => void;
  setPicker: (picker: DatePickerPickerType) => void;
  onYearMonthTabSelected: (nextTab: "month" | "year", previousTab: "day" | "month") => void;
  onDateChange?: (date?: DatePickerValueMap[DatePickerType]) => void;
  onPickerChange?: (picker: DatePickerPickerType) => void;
  handleOkClick: () => void;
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
  setSelectedDate: () => {},
  setPicker: () => {},
  firstDayOfWeek: 1,
  locale: {
    months: [],
    monthsShort: [],
    weekDays: [],
  },
  pickerType: "date",
  handleOkClick: () => {},
};
