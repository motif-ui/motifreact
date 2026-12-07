import styles from "../../../DatePickerBaseline.module.scss";
import { rotateArray } from "src/utils/utils";
import { DatePickerLocale } from "../../../types";
import { DaysOfWeek } from "../../../../Pickers/types";

type Props = {
  locale: DatePickerLocale;
  firstDayOfWeek: DaysOfWeek;
};

const WeekDays = ({ locale, firstDayOfWeek }: Props) => {
  return (
    <div className={styles.weekDays}>
      {rotateArray(locale.weekDays, "left", firstDayOfWeek).map(day => (
        <span key={day}>{day}</span>
      ))}
    </div>
  );
};

export default WeekDays;
