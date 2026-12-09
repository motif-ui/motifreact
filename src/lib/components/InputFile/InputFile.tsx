"use client";
import styles from "./InputFile.module.scss";
import { useMemo, useRef, useState } from "react";
import { useMotifContext } from "../../motif/context/MotifProvider.tsx";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults.ts";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField.tsx";
import { STATUS } from "@/components/Upload/constants.ts";
import { getFileErrors, isFileFailed } from "@/components/Upload/helper.ts";
import { FileType } from "@/components/Upload/types.ts";
import { MotifIcon } from "@/components/Motif/Icon";
import { LibraryTranslateFn } from "../../../i18n/types.ts";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils.ts";
import { generateUUIDV4 } from "../../../utils/utils.ts";
import { PropsWithRef } from "../../types.ts";
import { InputFileProps } from "./types.ts";
import { LabelArea } from "./components/LabelArea.tsx";

type Rules = Pick<InputFileProps, "accept" | "messages">;

const checkFiles = (files: FileType[], rules: Rules, t: LibraryTranslateFn) =>
  files.map(f => {
    const errors = getFileErrors(f.file, 0, rules, t);
    return errors.length ? { ...f, status: STATUS.CHECK_FAIL, messages: errors } : f;
  });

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
  const { accept, multiple = false, placeholder, messages, pill, ref, style, className, ...inputCommonProps } = props;
  const { t } = useMotifContext();
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<FileType[]>([]);

  const { size, error, success, disabled, name, onChange, onError } = useRegisterFormField({
    props: inputCommonProps,
    defaultValue: multiple ? [] : undefined,
    // Form clear: the selection and the native input are emptied
    valueStateSetter: () => {
      setSelectedFiles([]);
      syncNativeInput(hiddenInputRef.current, []);
    },
  });

  const rules = useMemo(() => ({ accept, messages }), [accept, messages]);
  const checkedFiles = useMemo(() => checkFiles(selectedFiles, rules, t), [selectedFiles, rules, t]);
  const errors = useMemo(() => toErrors(checkedFiles), [checkedFiles]);

  const updateFiles = (files: FileType[]) => {
    const checked = checkFiles(files, rules, t);
    setSelectedFiles(files);
    syncNativeInput(hiddenInputRef.current, checked);
    const validFiles = toValidFiles(checked);
    onChange?.(multiple ? validFiles : validFiles[0]);
    const fileErrors = toErrors(checked);
    fileErrors.length && onError?.(fileErrors);
  };

  const addNewFiles = (files: FileList | null) => {
    if (disabled) return;
    if (!files?.length) return syncNativeInput(hiddenInputRef.current, checkedFiles);
    updateFiles(Array.from(files).map(file => ({ file, id: generateUUIDV4(), status: STATUS.IDLE })));
  };

  const browse = () => hiddenInputRef.current?.click();

  const styleVariant = disabled ? "disabled" : error || errors.length ? "error" : success && "success";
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
        multiple={multiple}
        onChange={e => addNewFiles(e.target.files)}
      />
      <button className={styles.browseButton} onClick={browse} disabled={disabled} type="button">
        <MotifIcon name="search" size={size} />
        {t("g.browse")}
      </button>
      <LabelArea
        files={selectedFiles}
        errors={errors}
        size={size}
        disabled={disabled}
        placeholder={placeholder}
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
