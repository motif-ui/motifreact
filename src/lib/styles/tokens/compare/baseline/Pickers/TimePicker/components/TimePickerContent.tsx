import { useContext } from "react";
import TimeLabel from "./TimeLabel";
import TimeSelector from "./TimeSelector/TimeSelector";
import TimePeriodSelector from "./TimePeriodSelector";
import { TimePickerContext } from "../context/TimePickerProvider";
import styles from "../TimePickerBaseline.module.scss";
import { StandardProps } from "src/lib/types";
import { sanitizeModuleClassesWithOptions } from "src/utils/cssUtils.ts";

type Props = {
  removeLabel?: boolean;
} & StandardProps;

const TimePickerContent = (props: Props) => {
  const { removeLabel, className } = props;
  const { size, timePeriod } = useContext(TimePickerContext);
  const classes = sanitizeModuleClassesWithOptions(styles, { externalClasses: [className] }, size);

  return (
    <div className={classes}>
      {!removeLabel && <TimeLabel />}
      <TimeSelector />
      {timePeriod && <TimePeriodSelector />}
    </div>
  );
};

export default TimePickerContent;
