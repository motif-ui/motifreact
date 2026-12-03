"use client";
import styles from "./UploadList.module.scss";
import { useCallback } from "react";
import FileList from "@/components/Upload/UploadFileList/FileList";
import { UploadProvider } from "@/components/Upload/UploadProvider";
import DragArea from "@/components/Upload/UploadList/DragArea";
import { InputValue } from "../../Form/types";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField";
import { PropsWithRef } from "../../../types";
import usePropsWithThemeDefaults from "../../../motif/hooks/usePropsWithThemeDefaults";
import { sanitizeModuleRootClasses } from "../../../../utils/cssUtils";
import { UploadListProps } from "./types";
import { Validations } from "@/components/Form/validation/validations";
import { mapExternalValue, pickRequestProps, toFormValue } from "@/components/Upload/helper";
import { FileType } from "@/components/Upload/types.ts";

const UploadList = (p: PropsWithRef<UploadListProps, HTMLDivElement>) => {
  const props = usePropsWithThemeDefaults("UploadList", p);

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
      <div className={classes} style={style} ref={ref} data-mtf-component="upload-list">
        <DragArea disabled={disabled} readOnly={readOnly} error={error} success={success} onChange={changeHandler} onError={onError} />
        <FileList disabled={disabled} readOnly={readOnly} error={error} success={success} />
      </div>
    </UploadProvider>
  );
};

UploadList.displayName = "UploadList";
export default UploadList;
