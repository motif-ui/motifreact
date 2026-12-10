import { useCallback, useContext } from "react";
import TimePickerContent from "./TimePickerContent";
import { TimePickerContext } from "../context/TimePickerProvider";
import { Time } from "../types";
import PickerActions from "../../Pickers/components/PickerActions";

type Props = {
  onOkClick?: (time?: Time) => void;
  removeActionButtons?: boolean;
};

const TimePickerContainer = (props: Props) => {
  const { onOkClick, removeActionButtons } = props;
  const { size, resetTime, time } = useContext(TimePickerContext);

  const okClickHandler = useCallback(() => onOkClick?.(time), [onOkClick, time]);

  return (
    <>
      <TimePickerContent />
      {!removeActionButtons && <PickerActions size={size} onOkClick={okClickHandler} onClearClick={resetTime} spread />}
    </>
  );
};

export default TimePickerContainer;
