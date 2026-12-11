"use client";

import styles from "@/components/DatePicker/DatePicker.module.scss";
import MonthYearButton from "./MonthYearButton";
import { useContext, useState } from "react";
import { DatePickerContext } from "@/components/DatePicker/context/DatePickerProvider.tsx";

const MonthGrid = () => {
  const { pickerDate, setPickerDate, setPicker, onPickerChange, onDateChange, selectedDate, setSelectedDate, pickerType, locale } =
    useContext(DatePickerContext);
  const [activeDate] = useState(pickerDate);

  const handleMonthClick = (month: number) => {
    const newPickerDate = new Date(pickerDate.getFullYear(), month, 1);
    setPickerDate(newPickerDate);

    if (pickerType === "month") {
      selectedDate?.getMonth() !== newPickerDate.getMonth() && onDateChange?.(newPickerDate.getMonth());
      setSelectedDate(newPickerDate);
    } else if (pickerType === "month-year") {
      selectedDate?.getTime() !== newPickerDate.getTime() &&
        onDateChange?.({ month: newPickerDate.getMonth(), year: newPickerDate.getFullYear() });
      setSelectedDate(newPickerDate);
    } else if (pickerType === "date") {
      setPicker("day");
      onPickerChange?.("day");
    }
  };

  return (
    <div className={styles.monthSelector} data-testid="DatePickerMonthsContainer">
      {locale.monthsShort.map((label, month) => (
        <MonthYearButton
          key={month}
          label={label}
          onClick={() => handleMonthClick(month)}
          selected={
            pickerType === "month"
              ? month === selectedDate?.getMonth()
              : pickerType === "month-year"
                ? pickerDate.getFullYear() === selectedDate?.getFullYear() && month === selectedDate.getMonth()
                : pickerDate.getFullYear() === activeDate.getFullYear() && month === pickerDate.getMonth()
          }
        />
      ))}
    </div>
  );
};

export default MonthGrid;
