import { useCallback, useMemo } from "react";
import Picker from "../Motif/Pickers/Picker";
import { DatePickerProps, DatePickerType } from "./types";
import { DatePickerProvider } from "@/components/DatePicker/context/DatePickerProvider";
import DatePickerContainer from "@/components/DatePicker/components/DatePickerContainer";
import { dateToPickerValue, pickerValueToDate } from "@/components/DatePicker/components/helper";
import { PropsWithRef } from "../../types";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { useDateLocale } from "src/i18n/useDateLocale.ts";

export const DatePicker = <T extends DatePickerType = "date">(props: PropsWithRef<DatePickerProps<T>, HTMLDivElement>) => {
  const {
    size = "md",
    variant = "borderless",
    fluid,
    onOkClick,
    value,
    locale: propsLocale,
    onDateChange,
    onPickerChange,
    onClearClick,
    removeActionButtons,
    firstDayOfWeek = 1,
    pickerType = "date" as T,
    className,
    style,
    ref,
  } = usePropsWithThemeDefaults("DatePicker", props);
  const locale = useDateLocale(propsLocale);

  const valueTime = pickerValueToDate(value, pickerType)?.getTime();
  const valueDate = useMemo(() => (valueTime === undefined ? undefined : new Date(valueTime)), [valueTime]);

  const dateChangeHandler = useCallback((date?: Date) => onDateChange?.(dateToPickerValue(date, pickerType)), [onDateChange, pickerType]);
  const okClickHandler = useCallback((date?: Date) => onOkClick?.(dateToPickerValue(date, pickerType)), [onOkClick, pickerType]);

  return (
    <Picker size={size} variant={variant} fluid={fluid} ref={ref} style={style} className={`mtf-DatePicker ${className ?? ""}`.trim()}>
      <DatePickerProvider
        size={size}
        value={valueDate}
        locale={locale}
        firstDayOfWeek={firstDayOfWeek}
        fluid={!!fluid}
        onDateChange={dateChangeHandler}
        onPickerChange={onPickerChange}
        onClearClick={onClearClick}
        pickerType={pickerType}
      >
        <DatePickerContainer onOkClick={okClickHandler} removeActionButtons={removeActionButtons} />
      </DatePickerProvider>
    </Picker>
  );
};
DatePicker.displayName = "DatePicker";
export default DatePicker;
