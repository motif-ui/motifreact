"use client";

import { useMemo, useState } from "react";
import styles from "./FormField.module.scss";
import { useForm } from "@/components/Form/context/FormContext";
import { FieldContext } from "@/components/Form/context/FieldContext";
import { PropsWithRef } from "../../../types";
import { FormFieldProps } from "@/components/Form/FormFields/types";
import { sanitizeModuleRootClasses, sanitizeModuleClasses } from "../../../../utils/cssUtils";
import usePropsWithThemeDefaults from "../../../motif/hooks/usePropsWithThemeDefaults";

const FormField = (props: PropsWithRef<FormFieldProps, HTMLDivElement>) => {
  const formContext = useForm();
  if (!formContext) {
    throw new Error("FormField must be used inside a Form component");
  }

  const { label, helperText, name, children, validations, success, disabled, readOnly, ref, style, className } = usePropsWithThemeDefaults(
    "FormField",
    props,
  );
  const { size, formOrientation, labelOrientation, getInitialExternalError } = formContext;
  const [error, setError] = useState<string | undefined>(() => getInitialExternalError(name, disabled));

  const isRequired = validations?.some(validation => validation.requiredValidation);
  const showMark = isRequired && !label;
  const classNames = useMemo(
    () =>
      sanitizeModuleRootClasses(styles, className, [
        size,
        formOrientation + "Form",
        labelOrientation + "Label",
        isRequired && "required",
        error ? "error" : disabled || readOnly ? "disabled" : success && "success",
      ]),
    [className, disabled, error, formOrientation, isRequired, labelOrientation, readOnly, size, success],
  );

  const inputContainerClassNames = sanitizeModuleClasses(styles, "inputContainer", showMark && "withMark");

  return (
    <FieldContext value={{ fieldName: name, validations, disabled, readOnly, success, setFieldError: setError, error: !!error }}>
      <div className={classNames} ref={ref} data-testid="formField" {...(label && { "data-has-label": "" })} style={style}>
        {label && <span className={styles.label}>{label}</span>}
        <div className={inputContainerClassNames}>
          {children}
          {showMark && (
            <span className={styles.mark} aria-hidden="true">
              *
            </span>
          )}
          {(error || helperText) && <span className={styles.helper}>{error ?? helperText}</span>}
        </div>
      </div>
    </FieldContext>
  );
};

FormField.displayName = "FormField";
export default FormField;
