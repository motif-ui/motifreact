import { InputCommonProps, InputSize } from "../../Form/types";

export type InputFileProps = Omit<InputCommonProps, "value" | "readOnly"> & {
  accept?: string[];
  placeholder?: string;
  multiple?: boolean;
  onError?: (errors: string[]) => void;
} & InputFileDefaultableProps;

export type InputFileDefaultableProps = {
  size?: InputSize;
  pill?: boolean;
  messages?: InputFileMessages;
};

export type InputFileMessages = {
  mimeTypeMessage?: string;
};
