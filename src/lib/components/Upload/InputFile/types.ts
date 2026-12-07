import { InputCommonProps, InputSize } from "../../Form/types";

export type InputFileProps = Omit<InputCommonProps, "value"> & {
  /** Accepted mime types; every type when not given */
  accept?: string[];
  /** Maximum number of files; more than 1 lets the user pick several */
  maxFile?: number;
  customValidation?: (file: File) => { isValid: boolean; errorMessage?: string };
  /** Called with the messages of the files that fail a check. In a Form they also make the field invalid. */
  onError?: (errors: string[]) => void;
} & InputFileDefaultableProps;

export type InputFileDefaultableProps = {
  size?: InputSize;
  pill?: boolean;
  /**
   * ```
   * in bytes, per file
   * ```
   */
  maxSize?: number;
  messages?: InputFileMessages;
};

export type InputFileMessages = {
  maxFileMessage?: string;
  maxSizeMessage?: string;
  mimeTypeMessage?: string;
};
