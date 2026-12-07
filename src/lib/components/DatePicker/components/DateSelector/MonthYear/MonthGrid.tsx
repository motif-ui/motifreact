"use client";

import styles from "@/components/DatePicker/DatePicker.module.scss";
import MonthYearButton from "./MonthYearButton";
import { useContext, useState } from "react";
import { DatePickerContext } from "@/components/DatePicker/context/DatePickerProvider";

const MonthGrid = () => {
  const { pickerDate, setPickerDate, setPicker, onPickerChange, selectedDate, selectDate, pickerType, locale } =
    useContext(DatePickerContext);
  const [activeDate] = useState(pickerDate);

  const handleMonthClick = (month: number) => {
    const newPickerDate = new Date(pickerDate.getTime());
    newPickerDate.setMonth(month);

    if (pickerType === "date") {
      setPickerDate(newPickerDate);
      setPicker("day");
      onPickerChange?.("day");
    } else {
      selectDate(newPickerDate);
    }
  };

  const isSelected = (month: number) => {
    if (pickerType === "month") return month === selectedDate?.getMonth();
    if (pickerType === "month-year") return pickerDate.getFullYear() === selectedDate?.getFullYear() && month === selectedDate.getMonth();
    return pickerDate.getFullYear() === activeDate.getFullYear() && month === pickerDate.getMonth();
  };

  return (
    <div className={styles.monthSelector} data-testid="DatePickerMonthsContainer">
      {locale.monthsShort.map((label, month) => (
        <MonthYearButton key={month} label={label} onClick={() => handleMonthClick(month)} selected={isSelected(month)} />
      ))}
    </div>
  );
};

export default MonthGrid;
