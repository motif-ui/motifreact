"use client";

import { createContext, PropsWithChildren, useCallback, useEffect, useMemo, useState } from "react";
import {
  datePickerContextDefaultValues,
  DatePickerContextProps,
  DatePickerProviderProps,
  DatePickerPickerType,
  DatePickerType,
  DatePickerValueMap,
} from "../types";
import { DateUtils } from "../../../../utils/dateUtils";
import { dateToPickerValue, pickerValueToDate } from "@/components/DatePicker/components/helper.ts";

export const DatePickerContext = createContext<DatePickerContextProps>(datePickerContextDefaultValues);

export const DatePickerProvider = <T extends DatePickerType = "date">(props: PropsWithChildren<DatePickerProviderProps<T>>) => {
  const {
    children,
    value: rawValue,
    size,
    locale,
    fluid,
    onDateChange,
    onPickerChange,
    onClearClick,
    firstDayOfWeek,
    pickerType,
    onOkClick,
  } = props;
  const valueTime = DateUtils.getDateTimeless(pickerValueToDate(rawValue, pickerType))?.getTime();
  const value = useMemo(() => (valueTime === undefined ? undefined : new Date(valueTime)), [valueTime]);

  const [picker, setPicker] = useState<DatePickerPickerType>(
    pickerType === "date" ? "day" : pickerType === "month-year" ? "month" : pickerType,
  );
  const [previousTab, setPreviousTab] = useState<"day" | "month">("day");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(value);
  const [pickerDate, setPickerDate] = useState<Date>(value ?? DateUtils.getTodayTimeless());
  const today = useMemo(() => DateUtils.getTodayTimeless(), []);

  useEffect(() => {
    setSelectedDate(value);
    value && setPickerDate(value);
  }, [value]);

  const onYearMonthTabSelected = useCallback(
    (nextTab: "year" | "month", previousTab: "month" | "day") => {
      setPicker(nextTab);
      onPickerChange?.(nextTab);
      setPreviousTab(previousTab);
    },
    [onPickerChange],
  );

  const clearDatePicker = useCallback(() => {
    if (selectedDate) {
      setPickerDate(DateUtils.getTodayTimeless());
      onDateChange?.(undefined);
    }
    setSelectedDate(undefined);
    onClearClick?.();
  }, [onClearClick, onDateChange, selectedDate]);

  const handleOkClick = useCallback(() => onOkClick?.(dateToPickerValue(selectedDate, pickerType)), [onOkClick, pickerType, selectedDate]);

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
      setSelectedDate,
      setPicker,
      onDateChange: onDateChange as ((date?: DatePickerValueMap[DatePickerType]) => void) | undefined,
      onPickerChange,
      firstDayOfWeek,
      pickerType,
      handleOkClick,
    }),
    [
      clearDatePicker,
      fluid,
      locale,
      today,
      onDateChange,
      onPickerChange,
      onYearMonthTabSelected,
      picker,
      pickerDate,
      previousTab,
      selectedDate,
      size,
      firstDayOfWeek,
      pickerType,
      handleOkClick,
    ],
  );

  return <DatePickerContext value={contextValue}>{children}</DatePickerContext>;
};
