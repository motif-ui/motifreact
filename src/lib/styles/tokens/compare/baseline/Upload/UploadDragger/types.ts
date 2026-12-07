import { InputCommonProps, InputSize } from "@/components/Form/types";
import { UploadDefaultableProps, UploadProps } from "@/components/Upload/types";

export type UploadDraggerProps = UploadProps & InputCommonProps & UploadDraggerDefaultableProps;

export type UploadDraggerDefaultableProps = {
  size?: InputSize;
} & UploadDefaultableProps;
