import { HttpMethods, IconGlobalType, KeyValue, Size4SM } from "../../types";
import { ReactNode } from "react";

export type FileValue = Omit<FileType, "download" | "addedByValue" | "request">;

export type FileAction = {
  icon: IconGlobalType;
  onClick: (file: FileValue) => void;
};

export type FileType = {
  id: string;
  file: Pick<File, "name" | "size" | "type">;
  status: number;
  uploaded?: boolean;
  progress?: number;
  messages?: string[];
  serverMessage?: string;
  request?: XMLHttpRequest;
  download?: () => void;
  addedByValue?: boolean;
  src?: string;
  /** True while a server-side delete request for this file is in flight. */
  deleting?: boolean;
};

/**
 * This type is used to get already uploaded files on the server from the user
 */
export type FileObject = {
  id: string;
  onDownloadClick?: () => void;
  src?: string;
} & Pick<File, "name" | "size" | "type">;

export type RequestSettings = {
  url: string;
  method: HttpMethods;
  headers?: KeyValue[];
  /**
   * ```
   * in milliseconds, uploadRequest only
   * ```
   * Aborts the upload if no upload-progress event arrives for this long while data is still
   * being sent — this is what detects a stalled/hung connection. Resets on every progress tick;
   * stops applying once the upload phase completes (from then on we're just waiting on the
   * server's response). Falls back to DEFAULT_UPLOAD_STALL_TIMEOUT_MS.
   */
  stallTimeout?: number;
};

export type UploadMessages = {
  maxFileMessage?: string;
  maxSizeMessage?: string;
  fileExistsMessage?: string;
  mimeTypeMessage?: string;
  uploadFailMessage?: string;
};

/**
 * An upload that sends its files to the server itself, through the given requests.
 */
export type UploadRequestProps = {
  native?: false;
  uploadRequest: RequestSettings;
  deleteRequest: RequestSettings;
};

/**
 * A native upload sends nothing to the server itself: it keeps the selected files, which go out with the form's submit
 * (in the field's value and in its `<input type="file">`), so it takes no requests.
 */
export type UploadNativeProps = {
  /**
   * Keeps the selected files on the client, to be sent with the form's submit: no upload or delete request, no upload
   * button, and `autoUpload` is off.
   */
  native: true;
  uploadRequest?: never;
  deleteRequest?: never;
};

export type UploadProps = (UploadRequestProps | UploadNativeProps) & {
  accept?: Array<string>;
  maxFile?: number; // Maximum allowed files
  /**
   * ```
   * in bytes
   * ```
   */
  onError?: (errors: string[]) => void;
  customValidation?: (file: File) => CustomValidation;
  onUpload?: (files: FileType[], response?: unknown) => void;
  fileAction?: FileAction;
} & UploadDefaultableProps;

export type UploadDefaultableProps = {
  autoUpload?: boolean;
  messages?: UploadMessages;
  maxSize?: number; // Maximum allowed size in Bytes per file
};

export type UploadPropsDefault = {
  native: boolean;
  uploadRequest?: RequestSettings;
  deleteRequest?: RequestSettings;
  accept?: Array<string>;
  maxFile: number;
  maxSize?: number;
  autoUpload: boolean;
  messages?: UploadMessages;
  fileAction?: FileAction;
};

export type UploadContextType = {
  uploadProps: UploadPropsDefault;
  selectedFiles: FileType[];
  size: Size4SM;
  browse: () => void;
  uploadV2: (allFiles: FileType[], bulk?: boolean) => void;
  removeFiles: (filesToRemove: FileType[]) => void;
  addNewFiles: (files: FileList | null) => void;
  abort: (file: FileType) => void;
  reUpload: (file: FileType) => void;
};

export type UploadProviderProps = {
  disabled?: boolean;
  readOnly?: boolean;
  children: ReactNode;
  props: UploadProps;
  isUploadInput?: boolean;
  size?: Size4SM;
  name?: string;
  value?: FileType[];
};

export type UploadServerResponse = {
  status: "success" | "fail";
  message?: string;
};

export type InputState = "noFile" | "waitingToUpload" | "uploading" | "error" | "uploaded";

export const ContextDefaultValues: UploadContextType = {
  uploadProps: {
    native: false,
    uploadRequest: { url: "", method: "GET" },
    deleteRequest: { url: "", method: "GET" },
    autoUpload: true,
    maxFile: 1,
  },
  selectedFiles: [],
  size: "md",
  browse: () => {},
  uploadV2: () => {},
  removeFiles: () => {},
  abort: () => {},
  reUpload: () => {},
  addNewFiles: () => {},
};

type CustomValidation = { isValid: boolean; errorMessage?: string };
