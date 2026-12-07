"use client";

import { useContext } from "react";
import { DatePickerContext } from "@/components/DatePicker/context/DatePickerProvider";
import Header from "@/components/DatePicker/components/Header/Header";
import YearGrid from "./YearGrid";
import useYearPage from "./useYearPage";
import styles from "@/components/DatePicker/DatePicker.module.scss";

const YearSelector = () => {
  const { pickerDate, setPickerDate, setPicker, previousTab, onPickerChange, size, pickerType, selectedDate, selectDate } =
    useContext(DatePickerContext);
  const { years, showPrevPage, showNextPage } = useYearPage(pickerDate.getFullYear());

  const handleYearClick = (year: number) => {
    const newPickerDate = new Date(pickerDate.getTime());
    newPickerDate.setFullYear(year);

    if (pickerType === "year") {
      selectDate(newPickerDate);
    } else {
      setPickerDate(newPickerDate);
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
      <YearGrid
        years={years}
        selectedYear={pickerType === "year" ? selectedDate?.getFullYear() : pickerDate.getFullYear()}
        onYearClick={handleYearClick}
      />
    </>
  );
};

export default YearSelector;
