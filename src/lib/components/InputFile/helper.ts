import { FileType, ResolvedUploadMessages } from "@/components/Upload/types.ts";
import { LibraryTranslateFn } from "../../../i18n/types.ts";
import { getFileErrors, isFileFailed } from "@/components/Upload/helper.ts";
import { STATUS } from "@/components/Upload/constants.ts";
import { InputFileProps } from "./types.ts";

export type Rules = Pick<InputFileProps, "accept" | "maxFile" | "maxSize"> & { messages?: ResolvedUploadMessages };

export const checkFiles = (files: FileType[], rules: Rules, t: LibraryTranslateFn) =>
  files.reduce((acc, f) => {
    const errors = getFileErrors(f.file, toValidFiles(acc).length, rules, t);
    return [...acc, errors.length ? { ...f, status: STATUS.CHECK_FAIL, messages: errors } : f];
  }, [] as FileType[]);

export const toValidFiles = (files: FileType[]) => files.filter(f => !isFileFailed(f)).map(f => f.file as File);

export const toErrors = (files: FileType[]) => [...new Set(files.flatMap(f => f.messages ?? []))];

export const syncNativeInput = (input: HTMLInputElement | null, checkedFiles: FileType[]) => {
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
