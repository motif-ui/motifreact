import styles from "../../DatePicker.module.scss";
import { useContext } from "react";
import { DatePickerContext } from "../../context/DatePickerProvider";
import DaySelectorWithMonthYear from "@/components/DatePicker/components/DateSelector/Day/DaySelectorWithMonthYear";
import MonthSelector from "@/components/DatePicker/components/DateSelector/MonthYear/MonthSelector";
import YearSelector from "@/components/DatePicker/components/DateSelector/MonthYear/YearSelector";
import { sanitizeModuleClasses } from "../../../../../utils/cssUtils";
import MonthGrid from "@/components/DatePicker/components/DateSelector/MonthYear/MonthGrid";

const DateSelector = () => {
  const { picker, size, fluid, pickerType } = useContext(DatePickerContext);
  const classes = sanitizeModuleClasses(styles, "dateSelector", size, fluid && "fluid");

  return (
    <div className={classes}>
      {picker === "day" && <DaySelectorWithMonthYear />}
      {picker === "month" && (pickerType === "month" ? <MonthGrid /> : <MonthSelector />)}
      {picker === "year" && <YearSelector />}
    </div>
  );
};

export default DateSelector;
