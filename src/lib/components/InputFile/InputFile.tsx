"use client";
import styles from "./InputFile.module.scss";
import { useMemo, useRef, useState } from "react";
import { useMotifContext } from "../../motif/context/MotifProvider.tsx";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults.ts";
import { useRegisterFormField } from "@/components/Form/context/useRegisterFormField.tsx";
import { STATUS } from "@/components/Upload/constants.ts";
import { FileType } from "@/components/Upload/types.ts";
import { resolveMessages } from "@/components/Upload/helper.ts";
import { MotifIcon } from "@/components/Motif/Icon";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils.ts";
import { generateUUIDV4 } from "../../../utils/utils.ts";
import { PropsWithRef } from "../../types.ts";
import { InputFileProps } from "./types.ts";
import { LabelArea } from "./components/LabelArea.tsx";
import { checkFiles, syncNativeInput, toErrors, toValidFiles } from "./helper.ts";

const InputFile = (p: PropsWithRef<InputFileProps, HTMLDivElement>) => {
  const props = usePropsWithThemeDefaults("InputFile", p);
  const { accept, multiple, maxSize, maxFile, placeholder, messages, pill, ref, style, className, ...inputCommonProps } = props;
  const { t, locale } = useMotifContext();
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const [checkedFiles, setCheckedFiles] = useState<FileType[]>([]);

  const {
    size,
    error,
    success,
    disabled: disabledProp,
    readOnly,
    name,
    onChange,
    onError,
  } = useRegisterFormField({
    props: inputCommonProps,
    defaultValue: multiple ? [] : undefined,
    // Form clear: the selection and the native input are emptied
    valueStateSetter: () => {
      setCheckedFiles([]);
      syncNativeInput(hiddenInputRef.current, []);
    },
  });

  const disabled = disabledProp || readOnly;
  const errors = useMemo(() => toErrors(checkedFiles), [checkedFiles]);

  const updateFiles = (files: FileType[]) => {
    const checked = checkFiles(
      files,
      { accept, messages: resolveMessages(messages, locale), maxSize, maxFile: multiple ? maxFile : undefined },
      t,
    );
    setCheckedFiles(checked);
    syncNativeInput(hiddenInputRef.current, checked);
    const validFiles = toValidFiles(checked);
    onChange?.(multiple ? validFiles : validFiles[0]);
    onError?.(toErrors(checked));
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
        files={checkedFiles}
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
