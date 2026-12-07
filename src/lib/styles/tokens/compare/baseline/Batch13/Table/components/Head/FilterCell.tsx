import InputText from "@/components/Motif/InputText/InputText";
import { getSpanProps } from "../../helper";
import { TableContext } from "../../TableContext";
import { useContext } from "react";
import styles from "../../TableBaseline.module.scss";

type Props = {
  index: number;
  colSpan?: number;
  placeholder?: string;
};

const FilterCell = ({ index, colSpan, placeholder }: Props) => {
  const { updateFilterState } = useContext(TableContext);

  return (
    <th {...getSpanProps(colSpan)}>
      <div className={styles.thFilterContent}>
        <InputText size="sm" placeholder={placeholder} clearable onChange={val => updateFilterState(val as string, index)} />
      </div>
    </th>
  );
};

export default FilterCell;
