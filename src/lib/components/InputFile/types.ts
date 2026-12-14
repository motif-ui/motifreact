import { InputCommonProps, InputSize } from "../Form/types.ts";
import { UploadMessages } from "../Upload/types.ts";

export type InputFileProps = Omit<InputCommonProps, "value" | "readOnly"> & {
  accept?: string[];
  placeholder?: string;
  multiple?: boolean;
  maxFile?: number;
  onError?: (errors: string[]) => void;
} & InputFileDefaultableProps;

export type InputFileDefaultableProps = {
  size?: InputSize;
  pill?: boolean;
  maxSize?: number;
  messages?: InputFileMessages;
};

export type InputFileMessages = Pick<UploadMessages, "mimeTypeMessage" | "maxFileMessage" | "maxSizeMessage">;
