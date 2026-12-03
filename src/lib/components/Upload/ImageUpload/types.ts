import { UploadProps, FileObject, UploadRequestProps } from "../types";
import { InputCommonProps } from "../../Form/types";

export type ImageUploadProps = Omit<UploadProps, "maxFile" | "accept" | "autoUpload"> &
  UploadRequestProps &
  ImageUploadDefaultableProps & {
    value?: FileObject;
  };

export type ImageUploadDefaultableProps = Pick<InputCommonProps, "size">;
