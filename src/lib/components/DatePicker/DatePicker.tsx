import Picker from "../Motif/Pickers/Picker";
import { DatePickerProps, DatePickerType } from "./types";
import { DatePickerProvider } from "@/components/DatePicker/context/DatePickerProvider";
import DatePickerContainer from "@/components/DatePicker/components/DatePickerContainer";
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
    pickerType = "date",
    className,
    style,
    ref,
  } = usePropsWithThemeDefaults("DatePicker", props);
  const locale = useDateLocale(propsLocale);
  return (
    <Picker size={size} variant={variant} fluid={fluid} ref={ref} style={style} className={`mtf-DatePicker ${className ?? ""}`.trim()}>
      <DatePickerProvider
        size={size}
        value={value}
        locale={locale}
        firstDayOfWeek={firstDayOfWeek}
        fluid={!!fluid}
        onDateChange={onDateChange}
        onPickerChange={onPickerChange}
        onClearClick={onClearClick}
        pickerType={pickerType as T}
        onOkClick={onOkClick}
      >
        <DatePickerContainer removeActionButtons={removeActionButtons} />
      </DatePickerProvider>
    </Picker>
  );
};
DatePicker.displayName = "DatePicker";
export default DatePicker;
