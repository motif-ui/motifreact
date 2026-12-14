"use client";

import { useContext } from "react";
import { DatePickerContext } from "@/components/DatePicker/context/DatePickerProvider";
import Header from "@/components/DatePicker/components/Header/Header";
import useYearPage from "./useYearPage";
import styles from "@/components/DatePicker/DatePicker.module.scss";
import MonthYearButton from "@/components/DatePicker/components/DateSelector/MonthYear/MonthYearButton.tsx";

const YearSelector = () => {
  const {
    pickerDate,
    setPickerDate,
    setPicker,
    previousTab,
    onPickerChange,
    size,
    pickerType,
    onDateChange,
    selectedDate,
    setSelectedDate,
  } = useContext(DatePickerContext);
  const { years, showPrevPage, showNextPage } = useYearPage(pickerDate.getFullYear());

  const handleYearClick = (year: number) => {
    const newPickerDate = new Date(year, pickerDate.getMonth(), 1);
    setPickerDate(newPickerDate);
    if (pickerType === "year") {
      selectedDate?.getFullYear() !== newPickerDate.getFullYear() && onDateChange?.(newPickerDate.getFullYear());
      setSelectedDate(newPickerDate);
    } else if (pickerType === "date" || pickerType === "month-year") {
      setPicker(previousTab);
      onPickerChange?.(previousTab);
    }
  };

  return (
    <>
      <Header
        size={size}
        yearLabel={`${years[0]} - ${years[years.length - 1]}`}
        onPrevClick={showPrevPage}
        onNextClick={showNextPage}
        disableButtons
      />
      <hr className={styles.divider} />
      <div className={styles.yearSelector} data-testid="DatePickerYearsContainer">
        {years.map(year => (
          <MonthYearButton
            key={year}
            label={year}
            onClick={() => handleYearClick(year)}
            selected={year === (pickerType === "year" ? selectedDate?.getFullYear() : pickerDate.getFullYear())}
          />
        ))}
      </div>
    </>
  );
};

export default YearSelector;
