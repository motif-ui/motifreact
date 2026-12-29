"use client";
import styles from "./UploadInput.module.scss";
import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useMotifContext } from "../../../motif/context/MotifProvider";
import { InputState, UploadProps } from "../types";
import { STATUS } from "@/components/Upload/constants";
import { UploadContext, UploadProvider } from "@/components/Upload/UploadProvider";
import { LabelArea } from "@/components/Upload/UploadInput/components/LabelArea";
import useDeepCompareEffect from "use-deep-compare-effect";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField";
import { Validations } from "@/components/Form";
import { PropsWithRef } from "../../../types";
import { UploadInputProps, UploadInputWrapperProps } from "./types";
import usePropsWithThemeDefaults from "../../../motif/hooks/usePropsWithThemeDefaults";
import { sanitizeModuleRootClasses } from "../../../../utils/cssUtils";
import { MotifIcon } from "@/components/Motif/Icon";
import { InputValue } from "@/components/Form/types";
import { isFileFailed, mapExternalValue, toFormValue } from "@/components/Upload/helper";

const UploadInput = (p: PropsWithRef<UploadInputProps, HTMLDivElement>) => {
  const props = usePropsWithThemeDefaults("UploadInput", p);
  const {
    autoUpload,
    accept,
    maxSize,
    maxFile,
    messages,
    uploadRequest,
    deleteRequest,
    customValidation,
    onUpload,
    value: externalValue,
    fileAction,
    ref,
    style,
    className,
    ...inputCommonProps
  } = props;
  const mappedValue = mapExternalValue(externalValue);
  const readOnlyRef = useRef(false);
  const consumerOnChange = inputCommonProps.onChange;
  const onChangeUnlessReadOnly = useCallback((val?: InputValue) => !readOnlyRef.current && consumerOnChange?.(val), [consumerOnChange]);

  const { size, error, success, onError, disabled, readOnly, name, onChange } = useRegisterFormField({
    props: { ...inputCommonProps, onChange: onChangeUnlessReadOnly, value: toFormValue(mappedValue) },
    defaultValue: undefined,
    defaultValidations: [Validations.UploadItemSyncValidation],
    nonClearable: true,
    syncValue: false,
  });

  useLayoutEffect(() => {
    readOnlyRef.current = !!readOnly;
  }, [readOnly]);

  const uploadProps: UploadProps = {
    autoUpload,
    accept,
    maxSize,
    maxFile,
    messages,
    uploadRequest,
    deleteRequest,
    customValidation,
    fileAction,
    onUpload,
  };
  const inputCommonPropsAfterRegister = {
    size,
    error,
    success,
    onError,
    disabled,
    readOnly,
    name,
    onChange,
  };

  return (
    <UploadProvider props={uploadProps} isUploadInput name={name} disabled={disabled} readOnly={readOnly} value={mappedValue}>
      <UploadInputWrapper {...uploadProps} {...inputCommonPropsAfterRegister} ref={ref} style={style} className={className} />
    </UploadProvider>
  );
};

const UploadInputWrapper = (props: PropsWithRef<UploadInputWrapperProps, HTMLDivElement>) => {
  const { ref, onChange, disabled, size, success, error, onError, readOnly, style, className } = props;
  const {
    selectedFiles,
    browse,
    uploadProps: { autoUpload },
    uploadV2,
  } = useContext(UploadContext);
  const { t } = useMotifContext();

  const selectedFilesEqualityString = selectedFiles
    .map(f => f.id + f.file.name + f.file.size + f.file.type + f.status + (f.messages?.join("") || ""))
    .join(",");

  const errors = useMemo(
    () =>
      selectedFiles.reduce(
        (acc, file) =>
          isFileFailed(file) && file.messages?.length
            ? [...acc, ...file.messages.reduce((messages, err) => (!acc.includes(err) ? [...messages, err] : messages), [] as string[])]
            : acc,
        [] as string[],
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedFilesEqualityString],
  );

  const inputState: InputState = errors.length
    ? "error"
    : selectedFiles.some(f => f.status === STATUS.UPLOADING)
      ? "uploading"
      : selectedFiles.length && selectedFiles.every(f => f.status === STATUS.SUCCESS)
        ? "uploaded"
        : selectedFiles.some(f => f.status === STATUS.IDLE)
          ? "waitingToUpload"
          : "noFile";

  const styleVariant = disabled ? "disabled" : readOnly ? "readOnly" : error || inputState === "error" ? "error" : success && "success";

  useEffect(() => {
    onChange?.(toFormValue(selectedFiles));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFilesEqualityString, readOnly]);

  useDeepCompareEffect(() => {
    errors.length && onError?.(errors);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errors]);

  const isBrowseButtonDisabled =
    disabled || readOnly || !!selectedFiles.filter(f => f.status === STATUS.UPLOADING || f.status === STATUS.SUCCESS).length;
  const isUploadButtonDisabled = disabled || readOnly || selectedFiles.some(f => f.status !== STATUS.IDLE);

  const uploadHandler = useCallback(() => uploadV2(selectedFiles, true), [selectedFiles, uploadV2]);

  const classNames = sanitizeModuleRootClasses(styles, className, [styleVariant, size]);

  return (
    <div ref={ref} className={classNames} style={style} data-testid="uploadInputItem" data-mtf-component="upload-input">
      <button className={styles.browseButton} onClick={browse} disabled={isBrowseButtonDisabled} type="button">
        <MotifIcon name="search" size={size} />
        {t("g.browse")}
      </button>
      <LabelArea
        disabled={disabled}
        readOnly={readOnly}
        size={size}
        errors={errors}
        inputState={inputState}
        success={success}
        error={error}
      />
      {!autoUpload && !!selectedFiles.length && (
        <button className={styles.uploadButton} disabled={isUploadButtonDisabled} onClick={uploadHandler} type="button">
          <MotifIcon name="upload_2" size={size} />
          {t("g.upload")}
        </button>
      )}
    </div>
  );
};

UploadInput.displayName = "UploadInput";
export default UploadInput;
