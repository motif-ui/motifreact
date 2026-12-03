import { UploadProps, FileObject, UploadRequestProps } from "@/components/Upload/types";
import { InputCommonProps } from "@/components/Form/types";

export type ImageUploadProps = Omit<UploadProps, "maxFile" | "accept" | "autoUpload"> &
  UploadRequestProps &
  ImageUploadDefaultableProps & {
    value?: FileObject;
  };

export type ImageUploadDefaultableProps = Pick<InputCommonProps, "size">;
