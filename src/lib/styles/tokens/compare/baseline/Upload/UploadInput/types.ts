import { UploadDefaultableProps, UploadProps, UploadRequestProps } from "@/components/Upload/types";
import { InputCommonProps, InputSize, InputValue } from "@/components/Form/types";

export type UploadInputProps = UploadProps & UploadRequestProps & InputCommonProps & UploadInputDefaultableProps;

export type UploadInputDefaultableProps = {
  pill?: boolean;
  size?: InputSize;
} & UploadDefaultableProps;

export type UploadInputWrapperProps = UploadInputProps & {
  onFormFieldValueUpdate?: (value?: InputValue) => void;
  readOnly?: boolean;
  size: InputSize;
};
