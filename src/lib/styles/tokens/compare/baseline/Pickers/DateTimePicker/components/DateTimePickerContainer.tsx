"use client";

import { useCallback, useContext, useState } from "react";
import { DateTimePickerContext } from "../context/DateTimePickerProvider";
import DateTimeInfo from "./DateTimeInfo";
import { DatePickerProvider } from "../../DatePicker/context/DatePickerProvider";
import DateSelector from "../../DatePicker/components/DateSelector/DateSelector";
import { TimePickerProvider } from "../../TimePicker/context/TimePickerProvider";
import TimePickerContent from "../../TimePicker/components/TimePickerContent";
import { DatePickerPickerType } from "../../DatePicker/types";
import PickerActions from "../../Pickers/components/PickerActions";
import styles from "../DateTimePickerBaseline.module.scss";
import { sanitizeModuleClasses } from "src/utils/cssUtils";
import DateTimeTab from "./DateTimeTab";

type Props = {
  onOkClick?: (dateTime?: Date) => void;
  removeActionButtons?: boolean;
};

const DateTimePickerContainer = (props: Props) => {
  const { onOkClick, removeActionButtons } = props;
  const {
    activeTab,
    dateChangeHandler,
    timeChangeHandler,
    selectedValue,
    secondsEnabled,
    timeFormat,
    fluid,
    locale,
    size,
    currentTime,
    clearDateTimePicker,
    setSelectedTimePeriod,
    firstDayOfWeek,
  } = useContext(DateTimePickerContext)!;
  const [activeDatePickerSubPicker, setActiveDatePickerSubPicker] = useState<DatePickerPickerType>("day");

  const okClickHandler = useCallback(() => onOkClick?.(selectedValue), [onOkClick, selectedValue]);
  const classes = sanitizeModuleClasses(styles, "dateTimePickerContainer", size);

  return (
    <div className={classes}>
      {activeDatePickerSubPicker === "day" && (
        <>
          <DateTimeInfo />
          <div className={styles.tabItemContainer}>
            <DateTimeTab tabType="date" icon="calendar_month" />
            <DateTimeTab tabType="time" icon="schedule" />
          </div>
        </>
      )}
      {activeTab === "date" ? (
        <DatePickerProvider
          firstDayOfWeek={firstDayOfWeek}
          onDateChange={dateChangeHandler}
          value={selectedValue}
          onPickerChange={setActiveDatePickerSubPicker}
          fluid={!!fluid}
          locale={locale}
          size={size}
        >
          <DateSelector />
        </DatePickerProvider>
      ) : (
        <TimePickerProvider
          onTimeChange={timeChangeHandler}
          value={currentTime}
          secondsEnabled={!!secondsEnabled}
          format={timeFormat}
          size={size}
          locale={locale}
          onPeriodChange={setSelectedTimePeriod}
        >
          <TimePickerContent className={styles.timePicker} removeLabel />
        </TimePickerProvider>
      )}
      {!removeActionButtons && activeDatePickerSubPicker === "day" && (
        <PickerActions size={size} onOkClick={okClickHandler} onClearClick={clearDateTimePicker} />
      )}
    </div>
  );
};

export default DateTimePickerContainer;
