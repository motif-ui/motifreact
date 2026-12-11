"use client";

import styles from "./RadioGroup.module.scss";
import { useEffect, useState } from "react";
import { RadioGroupProps } from "./types";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField";
import { PropsWithRef } from "../../types";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { RadioGroupContext } from "@/components/RadioGroup/RadioGroupContext";

const RadioGroup = (p: PropsWithRef<RadioGroupProps, HTMLDivElement>) => {
  const props = usePropsWithThemeDefaults("RadioGroup", p);
  const { orientation = "vertical", children, value, ref, className, style } = props;
  const [selectedValue, setSelectedValue] = useState(value);
  const { size, error, readOnly, success, disabled, onChange, inFormField, name } = useRegisterFormField({
    props,
    defaultValue: undefined,
    valueStateSetter: setSelectedValue,
  });

  useEffect(() => {
    setSelectedValue(value);
  }, [value]);

  const contextValue = {
    name,
    selectedValue: selectedValue as string,
    setSelectedValue,
    disabled,
    onGroupChange: onChange,
    success,
    readOnly,
    error,
    size,
  };

  const classNames = sanitizeModuleRootClasses(styles, className, [orientation, size, inFormField && "inFormField"]);

  return (
    <div className={classNames} ref={ref} style={style} role="radiogroup" data-mtf-inline-control>
      <RadioGroupContext value={contextValue}>{children}</RadioGroupContext>
    </div>
  );
};

RadioGroup.displayName = "RadioGroup";
export default RadioGroup;
