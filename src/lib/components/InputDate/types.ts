import { InputCommonProps, InputSize } from "../Form/types";
import { DateFormat, DaysOfWeek } from "../Motif/Pickers/types";
import { DatePickerLocale, DatePickerType } from "../DatePicker/types";
import type { IconGlobalType, OverlayRefProps } from "../../types";

export type InputDateDefaultableProps = {
  format?: DateFormat;
  editable?: boolean;
  placeholder?: string;
  pill?: boolean;
  size?: InputSize;
  locale?: DatePickerLocale;
  firstDayOfWeek?: DaysOfWeek;
  icon?: IconGlobalType | null;
};

export type InputDateProps = InputCommonProps &
  OverlayRefProps &
  InputDateDefaultableProps & {
    /**
     * What the input picks. The value is a Date for "date", the month index (0-11) for "month", the year for "year" and
     * `{ month, year }` for "month-year". The format keeps only the parts the picker type shows.
     */
    pickerType?: DatePickerType;
  };
