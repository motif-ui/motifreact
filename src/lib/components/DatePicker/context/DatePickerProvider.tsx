"use client";

import { createContext, PropsWithChildren, useCallback, useEffect, useMemo, useState } from "react";
import { datePickerContextDefaultValues, DatePickerContextProps, DatePickerProviderProps, DatePickerPickerType } from "../types";
import { DateUtils } from "../../../../utils/dateUtils";
import { isSamePickerValue } from "@/components/DatePicker/components/helper";

export const DatePickerContext = createContext<DatePickerContextProps>(datePickerContextDefaultValues);

export const DatePickerProvider = (props: PropsWithChildren<DatePickerProviderProps>) => {
  const { children, value, size, locale, fluid, onDateChange, onPickerChange, onClearClick, firstDayOfWeek, pickerType = "date" } = props;

  const [picker, setPicker] = useState<DatePickerPickerType>(
    pickerType === "date" ? "day" : pickerType === "month-year" ? "month" : pickerType,
  );
  const [previousTab, setPreviousTab] = useState<"day" | "month">("day");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(DateUtils.getDateTimeless(value));
  const [pickerDate, setPickerDate] = useState<Date>(DateUtils.getDateTimeless(value) ?? DateUtils.getTodayTimeless());
  const today = useMemo(() => DateUtils.getTodayTimeless(), []);

  useEffect(() => setSelectedDate(value), [value]);

  const onYearMonthTabSelected = useCallback(
    (nextTab: "year" | "month", previousTab: "month" | "day") => {
      setPicker(nextTab);
      onPickerChange?.(nextTab);
      setPreviousTab(previousTab);
    },
    [onPickerChange],
  );

  const selectDate = useCallback(
    (date: Date) => {
      !isSamePickerValue(selectedDate, date, pickerType) && onDateChange?.(date);
      setSelectedDate(date);
      setPickerDate(date);
    },
    [onDateChange, pickerType, selectedDate],
  );

  const clearDatePicker = useCallback(() => {
    if (selectedDate) {
      setPickerDate(DateUtils.getTodayTimeless());
      onDateChange?.(undefined);
    }
    setSelectedDate(undefined);
    onClearClick?.();
  }, [onClearClick, onDateChange, selectedDate]);

  const contextValue: DatePickerContextProps = useMemo(
    () => ({
      size,
      pickerDate,
      selectedDate,
      previousTab,
      clearDatePicker,
      picker,
      locale,
      setPickerDate,
      onYearMonthTabSelected,
      fluid,
      today,
      selectDate,
      setPicker,
      onPickerChange,
      firstDayOfWeek,
      pickerType,
    }),
    [
      clearDatePicker,
      fluid,
      locale,
      today,
      onPickerChange,
      onYearMonthTabSelected,
      picker,
      pickerDate,
      previousTab,
      selectDate,
      selectedDate,
      size,
      firstDayOfWeek,
      pickerType,
    ],
  );

  return <DatePickerContext value={contextValue}>{children}</DatePickerContext>;
};
