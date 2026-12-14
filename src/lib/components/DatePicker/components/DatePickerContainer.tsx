import DateSelector from "@/components/DatePicker/components/DateSelector/DateSelector";
import PickerActions from "@/components/Motif/Pickers/components/PickerActions";
import { useContext } from "react";
import { DatePickerContext } from "@/components/DatePicker/context/DatePickerProvider";

type Props = {
  removeActionButtons?: boolean;
};

const DatePickerContainer = (props: Props) => {
  const { removeActionButtons } = props;
  const { size, clearDatePicker, handleOkClick } = useContext(DatePickerContext);

  return (
    <>
      <DateSelector />
      {!removeActionButtons && <PickerActions onOkClick={handleOkClick} size={size} onClearClick={clearDatePicker} />}
    </>
  );
};

export default DatePickerContainer;
