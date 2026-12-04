"use client";
import { useCallback } from "react";
import FileList from "@/components/Upload/UploadFileList/FileList";
import { UploadProvider } from "@/components/Upload/UploadProvider";
import DragArea from "@/components/Upload/UploadDragger/components/DragArea";
import { sanitizeModuleRootClasses } from "../../../../utils/cssUtils";
import styles from "./UploadDragger.module.scss";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField";
import { InputValue } from "../../Form/types";
import { PropsWithRef } from "../../../types";
import { UploadDraggerProps } from "./types";
import usePropsWithThemeDefaults from "../../../motif/hooks/usePropsWithThemeDefaults";
import { Validations } from "@/components/Form/validation/validations";
import { mapExternalValue, pickRequestProps, toFormValue } from "@/components/Upload/helper";
import { FileType } from "@/components/Upload/types.ts";

const UploadDragger = (p: PropsWithRef<UploadDraggerProps, HTMLDivElement>) => {
  const props = usePropsWithThemeDefaults("UploadDragger", p);

  const {
    native,
    autoUpload,
    accept,
    maxSize,
    maxFile,
    messages,
    name,
    onChange,
    ref,
    customValidation,
    onUpload,
    value: externalValue,
    className,
    style,
    fileAction,
  } = props;
  const mappedValue = mapExternalValue(externalValue);

  const { size, error, readOnly, success, disabled, onError, onFormFieldValueUpdate } = useRegisterFormField({
    props: { ...props, value: toFormValue(mappedValue) },
    defaultValue: [],
    defaultValidations: native ? undefined : [Validations.UploadItemSyncValidation],
    nonClearable: true,
  });

  const changeHandler = useCallback(
    (val: InputValue) => {
      const sanitizedValue = toFormValue(val as FileType[]);
      onChange?.(sanitizedValue);
      onFormFieldValueUpdate?.(sanitizedValue);
    },
    [onChange, onFormFieldValueUpdate],
  );

  const classes = sanitizeModuleRootClasses(styles, className, [size]);

  return (
    <UploadProvider
      props={{
        ...pickRequestProps(props),
        autoUpload,
        accept,
        maxSize,
        maxFile,
        messages,

        customValidation,
        onUpload,
        fileAction,
      }}
      value={mappedValue}
      size={size}
      name={name}
      disabled={disabled}
      readOnly={readOnly}
    >
      <div className={classes} style={style} ref={ref} data-testid="uploadDragger" data-mtf-component="upload-dragger">
        <DragArea disabled={disabled} readOnly={readOnly} error={error} success={success} onChange={changeHandler} onError={onError} />
        <FileList disabled={disabled} readOnly={readOnly} error={error} success={success} />
      </div>
    </UploadProvider>
  );
};

UploadDragger.displayName = "UploadDragger";
export default UploadDragger;
