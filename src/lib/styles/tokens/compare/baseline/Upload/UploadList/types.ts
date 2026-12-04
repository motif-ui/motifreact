import { InputCommonProps, InputSize } from "@/components/Form/types";
import { UploadDefaultableProps, UploadProps, UploadRequestProps } from "@/components/Upload/types";

export type UploadListProps = UploadProps & UploadRequestProps & InputCommonProps & UploadListDefaultableProps;

export type UploadListDefaultableProps = {
  size?: InputSize;
} & UploadDefaultableProps;
