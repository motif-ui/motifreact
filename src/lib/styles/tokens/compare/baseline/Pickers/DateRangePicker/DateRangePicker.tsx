import { PropsWithRef } from "src/lib/types";
import Picker from "../Pickers/Picker";
import { DateRangePickerProvider } from "./context/DateRangePickerProvider";
import { DateRangePickerProps } from "./types";
import DateRangePickerContainer from "./components/DateRangePickerContainer";
import usePropsWithThemeDefaults from "src/lib/motif/hooks/usePropsWithThemeDefaults";
import { useDateLocale } from "src/i18n/useDateLocale.ts";

const DateRangePicker = (props: PropsWithRef<DateRangePickerProps, HTMLDivElement>) => {
  const {
    value,
    size = "md",
    variant = "borderless",
    locale: propsLocale,
    ref,
    onDateChange,
    onOkClick,
    onClearClick,
    removeActionButtons,
    firstDayOfWeek = 1,
    className,
    style,
  } = usePropsWithThemeDefaults("DateRangePicker", props);

  const locale = useDateLocale(propsLocale);
  return (
    <Picker size={size} variant={variant} wide ref={ref} style={style} className={`mtf-DateRangePicker ${className ?? ""}`.trim()}>
      <DateRangePickerProvider value={value} size={size} locale={locale} firstDayOfWeek={firstDayOfWeek} onDateChange={onDateChange}>
        <DateRangePickerContainer removeActionButtons={removeActionButtons} onOkClick={onOkClick} onClearClick={onClearClick} />
      </DateRangePickerProvider>
    </Picker>
  );
};

DateRangePicker.displayName = "DateRangePicker";
export default DateRangePicker;
