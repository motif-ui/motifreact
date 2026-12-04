import { InputCommonProps, InputSize } from "@/components/Form/types";
import { UploadDefaultableProps, UploadProps, UploadRequestProps } from "@/components/Upload/types";

export type UploadDraggerProps = UploadProps & UploadRequestProps & InputCommonProps & UploadDraggerDefaultableProps;

export type UploadDraggerDefaultableProps = {
  size?: InputSize;
} & UploadDefaultableProps;
