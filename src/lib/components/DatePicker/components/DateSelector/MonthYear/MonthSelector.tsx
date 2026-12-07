"use client";

import styles from "../../../DatePicker.module.scss";
import { useCallback, useContext } from "react";
import { DatePickerContext } from "@/components/DatePicker/context/DatePickerProvider";
import Header from "@/components/DatePicker/components/Header/Header";
import MonthGrid from "./MonthGrid";

const MonthSelector = () => {
  const { pickerDate, setPickerDate, size } = useContext(DatePickerContext);

  const prevClickHandler = useCallback(() => {
    setPickerDate(new Date(pickerDate.getFullYear() - 1, pickerDate.getMonth()));
  }, [pickerDate, setPickerDate]);

  const nextClickHandler = useCallback(() => {
    setPickerDate(new Date(pickerDate.getFullYear() + 1, pickerDate.getMonth()));
  }, [pickerDate, setPickerDate]);

  return (
    <>
      <Header size={size} yearLabel={pickerDate.getFullYear().toString()} onPrevClick={prevClickHandler} onNextClick={nextClickHandler} />
      <hr className={styles.divider} />
      <MonthGrid />
    </>
  );
};

export default MonthSelector;
