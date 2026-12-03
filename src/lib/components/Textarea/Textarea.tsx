"use client";
import styles from "./Textarea.module.scss";
import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField";
import { PropsWithRef } from "../../types";
import { TextareaProps } from "./types";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";

const Textarea = (p: PropsWithRef<TextareaProps, HTMLDivElement>) => {
  const props = usePropsWithThemeDefaults("Textarea", p);
  const { placeholder, maxLength, rows = 4, style, value = "", ref, className } = props;
  const [itemValue, setItemValue] = useState(value as string);
  const valueStr = value as string;
  const hasMaxLength = maxLength !== undefined && maxLength >= 0;
  const limitedValue = hasMaxLength && valueStr && valueStr.length > maxLength ? valueStr.substring(0, maxLength) : valueStr;
  const { size, error, readOnly, success, disabled, onChange, name } = useRegisterFormField({
    props: { ...props, value: limitedValue },
    defaultValue: "",
    valueStateSetter: setItemValue,
  });

  useEffect(() => {
    setItemValue(limitedValue);
  }, [limitedValue]);

  const changeHandler = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      const val = e.target.value;
      setItemValue(val);
      onChange?.(val);
    },
    [onChange],
  );

  const classNames = sanitizeModuleRootClasses(styles, className, [
    size,
    hasMaxLength && "hasCounter",
    disabled ? "disabled" : error ? "error" : success && "success",
    !disabled && readOnly && "readOnly",
  ]);

  return (
    <div className={classNames} ref={ref} data-mtf-component="textarea" style={style}>
      <textarea
        name={name}
        data-testid="textareaItem"
        className={styles.textArea}
        placeholder={placeholder}
        value={itemValue}
        readOnly={readOnly}
        disabled={disabled}
        maxLength={maxLength}
        rows={rows}
        onChange={changeHandler}
      />
      {hasMaxLength && (
        <span className={styles.counterArea}>
          {itemValue.length || 0}/{maxLength}
        </span>
      )}
    </div>
  );
};

Textarea.displayName = "Textarea";
export default Textarea;
