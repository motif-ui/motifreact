"use client";
import styles from "./InputFile.module.scss";
import { useMemo, useRef, useState } from "react";
import { useMotifContext } from "../../../motif/context/MotifProvider";
import usePropsWithThemeDefaults from "../../../motif/hooks/usePropsWithThemeDefaults";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField";
import { STATUS } from "@/components/Upload/constants";
import { getFileErrors, isFileFailed } from "@/components/Upload/helper";
import { FileType } from "@/components/Upload/types";
import { MotifIcon } from "@/components/Motif/Icon";
import { LibraryTranslateFn } from "../../../../i18n/types";
import { sanitizeModuleRootClasses } from "../../../../utils/cssUtils";
import { generateUUIDV4 } from "../../../../utils/utils";
import { PropsWithRef } from "../../../types";
import { InputFileProps } from "./types";
import { LabelArea } from "./components/LabelArea";

type Rules = Pick<InputFileProps, "accept" | "maxFile" | "maxSize" | "messages" | "customValidation">;

const checkFiles = (files: FileType[], rules: Rules, t: LibraryTranslateFn) =>
  files.reduce((acc, f) => {
    const errors = getFileErrors(f.file, acc.filter(c => !isFileFailed(c)).length, rules, t);
    return [...acc, errors.length ? { ...f, status: STATUS.CHECK_FAIL, messages: errors } : f];
  }, [] as FileType[]);

const toValidFiles = (files: FileType[]) => files.filter(f => !isFileFailed(f)).map(f => f.file as File);

const toErrors = (files: FileType[]) => [...new Set(files.flatMap(f => f.messages ?? []))];

const syncNativeInput = (input: HTMLInputElement | null, checkedFiles: FileType[]) => {
  if (!input) return;
  const validFiles = toValidFiles(checkedFiles);
  if (typeof DataTransfer === "undefined") {
    (!checkedFiles.length || validFiles.length < checkedFiles.length) && (input.value = "");
    return;
  }
  const dataTransfer = new DataTransfer();
  validFiles.forEach(file => dataTransfer.items.add(file));
  input.files = dataTransfer.files;
};

const InputFile = (p: PropsWithRef<InputFileProps, HTMLDivElement>) => {
  const props = usePropsWithThemeDefaults("InputFile", p);
  const { accept, maxFile = 1, maxSize, messages, customValidation, pill, ref, style, className, ...inputCommonProps } = props;
  const { t } = useMotifContext();
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<FileType[]>([]);

  const { size, error, success, disabled, readOnly, name, onChange, onError } = useRegisterFormField({
    props: inputCommonProps,
    defaultValue: [],
    // Form clear: the native input is emptied too
    valueStateSetter: (files: FileType[]) => {
      setSelectedFiles(files);
      syncNativeInput(hiddenInputRef.current, files);
    },
  });

  const rules = useMemo(
    () => ({ accept, maxFile, maxSize, messages, customValidation }),
    [accept, maxFile, maxSize, messages, customValidation],
  );
  const checkedFiles = useMemo(() => checkFiles(selectedFiles, rules, t), [selectedFiles, rules, t]);
  const errors = useMemo(() => toErrors(checkedFiles), [checkedFiles]);

  const updateFiles = (files: FileType[]) => {
    const checked = checkFiles(files, rules, t);
    setSelectedFiles(files);
    syncNativeInput(hiddenInputRef.current, checked);
    onChange?.(toValidFiles(checked));
    const fileErrors = toErrors(checked);
    fileErrors.length && onError?.(fileErrors);
  };

  const addNewFiles = (files: FileList | null) => {
    if (disabled || readOnly) return;
    if (!files?.length) return syncNativeInput(hiddenInputRef.current, checkedFiles);
    updateFiles(Array.from(files).map(file => ({ file, id: generateUUIDV4(), status: STATUS.IDLE })));
  };

  const browse = () => hiddenInputRef.current?.click();

  const styleVariant = disabled ? "disabled" : readOnly ? "readOnly" : error || errors.length ? "error" : success && "success";
  const classNames = sanitizeModuleRootClasses(styles, className, [styleVariant, size, pill && "pill"]);

  return (
    <div ref={ref} className={classNames} style={style} data-testid="inputFile" data-mtf-component="input-file">
      <input
        ref={hiddenInputRef}
        type="file"
        hidden
        name={name}
        disabled={disabled}
        accept={accept?.join(",")}
        multiple={maxFile > 1}
        onChange={e => addNewFiles(e.target.files)}
      />
      <button className={styles.browseButton} onClick={browse} disabled={disabled || readOnly} type="button">
        <MotifIcon name="search" size={size} />
        {t("g.browse")}
      </button>
      <LabelArea
        files={selectedFiles}
        errors={errors}
        size={size}
        disabled={disabled}
        readOnly={readOnly}
        error={error}
        success={success}
        onBrowse={browse}
        onClear={() => updateFiles([])}
      />
    </div>
  );
};

InputFile.displayName = "InputFile";
export default InputFile;
