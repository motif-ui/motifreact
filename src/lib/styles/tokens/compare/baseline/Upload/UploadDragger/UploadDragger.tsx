"use client";
import { useCallback, useState } from "react";
import FileList from "../UploadFileList/FileList";
import { UploadProvider } from "@/components/Upload/UploadProvider";
import DragArea from "./components/DragArea";
import { sanitizeModuleRootClasses } from "src/utils/cssUtils";
import styles from "./UploadDraggerBaseline.module.scss";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField";
import { InputValue } from "@/components/Form/types";
import { PropsWithRef } from "src/lib/types";
import { UploadDraggerProps } from "./types";
import usePropsWithThemeDefaults from "src/lib/motif/hooks/usePropsWithThemeDefaults";
import { Validations } from "@/components/Form/validation/validations";
import { mapExternalValue, toFormValue } from "@/components/Upload/helper";
import { FileType } from "@/components/Upload/types.ts";

const UploadDragger = (p: PropsWithRef<UploadDraggerProps, HTMLDivElement>) => {
  const props = usePropsWithThemeDefaults("UploadDragger", p);

  const {
    autoUpload,
    accept,
    maxSize,
    maxFile,
    messages,
    uploadRequest,
    deleteRequest,
    name,
    ref,
    customValidation,
    onUpload,
    value: externalValue,
    className,
    style,
    fileAction,
  } = props;
  const mappedValue = mapExternalValue(externalValue);

  // The form value follows the files in the provider, which reach the form through onChange, so only the initial value is given
  const [initialFormValue] = useState(() => toFormValue(mappedValue));
  const { size, error, readOnly, success, disabled, onError, onChange } = useRegisterFormField({
    props: { ...props, value: initialFormValue },
    defaultValue: [],
    defaultValidations: [Validations.UploadItemSyncValidation],
    nonClearable: true,
  });

  const changeHandler = useCallback((val: InputValue) => onChange?.(toFormValue(val as FileType[])), [onChange]);

  const classes = sanitizeModuleRootClasses(styles, className, [size]);

  return (
    <UploadProvider
      props={{ autoUpload, accept, maxSize, maxFile, messages, uploadRequest, deleteRequest, customValidation, onUpload, fileAction }}
      value={mappedValue}
      size={size}
      name={name}
      disabled={disabled}
      readOnly={readOnly}
    >
      <div className={classes} style={style} ref={ref} data-testid="uploadDragger" data-mtf-component="upload-dragger">
        <DragArea disabled={disabled || readOnly} error={error} success={success} onChange={changeHandler} onError={onError} />
        <FileList disabled={disabled} readOnly={readOnly} />
      </div>
    </UploadProvider>
  );
};

UploadDragger.displayName = "UploadDragger";
export default UploadDragger;
