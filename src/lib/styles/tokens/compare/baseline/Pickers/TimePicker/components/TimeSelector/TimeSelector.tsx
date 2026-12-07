import styles from "../../TimePickerBaseline.module.scss";

import { memo, useContext } from "react";
import { HOURS, HOURS12, MINUTES, SECONDS } from "../../../Pickers/helper";
import { TimePickerContext } from "../../context/TimePickerProvider";
import TimeHeader from "./TimeHeader";
import TimeStripe from "./TimeStripe";

const TimeSelector = memo(() => {
  const { secondsEnabled, format } = useContext(TimePickerContext);

  return (
    <>
      <TimeHeader />
      <div className={styles.stripeContainer} data-testid="timeStripeContainer">
        <TimeStripe type="hours" numbers={format === "12h" ? HOURS12 : HOURS} />
        <TimeStripe type="minutes" numbers={MINUTES} />
        {secondsEnabled && <TimeStripe type="seconds" numbers={SECONDS} />}
      </div>
    </>
  );
});

export default TimeSelector;
