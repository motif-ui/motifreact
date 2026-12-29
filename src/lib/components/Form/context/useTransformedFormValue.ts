import { useState } from "react";

/**
 * The form keeps the initial value as it is, and gets a changed value run through `transformer`, like the typed values.
 */
export const useTransformedFormValue = <T, R>(value: T | undefined, transformer?: (value: T) => R) => {
  const [initialValue] = useState(value);
  const [valueChanged, setValueChanged] = useState(false);
  if (!valueChanged && value !== initialValue) setValueChanged(true);
  return valueChanged && transformer && value !== undefined ? transformer(value) : value;
};
