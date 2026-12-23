import { UploadDefaultableProps, UploadProps } from "../../Upload/types";
import { InputCommonProps, InputSize } from "../../Form/types";

export type UploadInputProps = UploadProps & InputCommonProps & UploadInputDefaultableProps;

export type UploadInputDefaultableProps = {
  pill?: boolean;
  size?: InputSize;
} & UploadDefaultableProps;

export type UploadInputWrapperProps = UploadInputProps & {
  readOnly?: boolean;
  size: InputSize;
};
