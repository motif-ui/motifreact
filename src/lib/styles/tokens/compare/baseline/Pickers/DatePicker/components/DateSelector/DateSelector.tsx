import styles from "../../DatePickerBaseline.module.scss";
import { useContext } from "react";
import { DatePickerContext } from "../../context/DatePickerProvider";
import DaySelectorWithMonthYear from "./Day/DaySelectorWithMonthYear";
import MonthSelector from "./MonthYear/MonthSelector";
import YearSelector from "./MonthYear/YearSelector";
import { sanitizeModuleClasses } from "src/utils/cssUtils";

const DateSelector = () => {
  const { picker, size, fluid } = useContext(DatePickerContext);
  const classes = sanitizeModuleClasses(styles, "dateSelector", size, fluid && "fluid");

  return (
    <div className={classes}>
      {picker === "day" ? <DaySelectorWithMonthYear /> : picker === "month" ? <MonthSelector /> : <YearSelector />}
    </div>
  );
};

export default DateSelector;
