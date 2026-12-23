"use client";
import styles from "./UploadList.module.scss";
import { useCallback, useState } from "react";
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
import { mapExternalValue, toFormValue } from "@/components/Upload/helper";
import { FileType } from "@/components/Upload/types.ts";

const UploadList = (p: PropsWithRef<UploadListProps, HTMLDivElement>) => {
  const props = usePropsWithThemeDefaults("UploadList", p);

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
      <div className={classes} style={style} ref={ref} data-mtf-component="upload-list">
        <DragArea disabled={disabled} readOnly={readOnly} error={error} success={success} onChange={changeHandler} onError={onError} />
        <FileList disabled={disabled} readOnly={readOnly} error={error} success={success} />
      </div>
    </UploadProvider>
  );
};

UploadList.displayName = "UploadList";
export default UploadList;
