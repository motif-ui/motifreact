"use client";

import { cloneElement, useContext, useRef, useState } from "react";
import IconButton from "@/components/IconButton";
import Popover from "@/components/Popover";
import Form from "@/components/Form";
import { InputValue, NameInputValue } from "@/components/Form/types";
import { TableContext } from "@/components/Table/TableContext";
import { ColumnCustomFilter, RowBackground } from "@/components/Table/types";
import styles from "../../Table.module.scss";

type Props = {
  index: number;
  customFilter: ColumnCustomFilter;
  background: RowBackground;
};

const isEmpty = (value: InputValue) => value === undefined || value === "" || (Array.isArray(value) && !value.length);

const CustomFilterButton = ({ index, customFilter, background }: Props) => {
  const { columnStates, updateCustomFilterState } = useContext(TableContext);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  const appliedValues = columnStates[index]?.customFilterValues;
  const apply = (values?: NameInputValue) => {
    const filledValues = Object.fromEntries(Object.entries(values ?? {}).filter(([, value]) => !isEmpty(value)));
    updateCustomFilterState(index, Object.keys(filledValues).length ? filledValues : undefined);
    setOpen(false);
  };

  return (
    <>
      <IconButton
        ref={anchorRef}
        name="filter_alt"
        variant={appliedValues ? "primary" : background === "opposite" ? "negative" : "strong"}
        size="sm"
        onClick={() => setOpen(!open)}
      />
      <Popover anchorRef={anchorRef} open={open} onClose={() => setOpen(false)} closeOnOutsideClick closeOnEscape>
        <Form
          className={styles.customFilterContent}
          size="xs"
          enableClearButton
          submitButtonLabel={customFilter.submitButtonLabel}
          onClear={() => apply()}
          onSubmit={({ values }) => apply(values)}
        >
          {customFilter.fields.map(({ name, input }) => (
            <Form.Field key={name} name={name}>
              {appliedValues ? cloneElement(input, { value: appliedValues[name] }) : input}
            </Form.Field>
          ))}
        </Form>
      </Popover>
    </>
  );
};

export default CustomFilterButton;
