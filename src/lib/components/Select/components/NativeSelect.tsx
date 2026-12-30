import styles from "../Select.module.scss";
import type { ChangeEvent } from "react";
import { SelectItem, SelectOrGroupItem } from "@/components/Select/types";
import { flattenItems, getFilterableValue } from "@/components/Select/helper";

type Props = {
  data: SelectOrGroupItem[];
  values: string[];
  multiple?: boolean;
  placeholder: string;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  error?: boolean;
  onChange: (items: SelectItem[]) => void;
};

const NativeSelect = (props: Props) => {
  const { data, values, multiple, placeholder, name, disabled, readOnly, error, onChange } = props;

  const changeHandler = (e: ChangeEvent<HTMLSelectElement>) => {
    if (readOnly) return;
    const selectedValues = Array.from(e.target.selectedOptions, option => option.value);
    onChange(flattenItems(data).filter(item => selectedValues.includes(item.value)));
  };

  const renderOption = (item: SelectItem) => (
    <option key={item.value} value={item.value}>
      {getFilterableValue(item)}
    </option>
  );

  return (
    <select
      className={styles.nativeSelect}
      name={name}
      multiple={multiple}
      value={multiple ? values : (values[0] ?? "")}
      onChange={changeHandler}
      disabled={disabled}
      aria-readonly={readOnly}
      aria-invalid={error}
    >
      {!multiple && <option value="">{placeholder}</option>}
      {data.map(item =>
        "groupLabel" in item ? (
          <optgroup key={item.groupKey} label={item.groupLabel}>
            {item.items.map(renderOption)}
          </optgroup>
        ) : (
          renderOption(item)
        ),
      )}
    </select>
  );
};

export default NativeSelect;
