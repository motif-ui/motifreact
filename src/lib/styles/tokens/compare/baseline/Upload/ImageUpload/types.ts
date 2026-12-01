import { UploadProps, FileObject } from "@/components/Upload/types";
import { InputCommonProps } from "@/components/Form/types";

export type ImageUploadProps = Omit<UploadProps, "maxFile" | "accept" | "autoUpload"> &
  ImageUploadDefaultableProps & {
    value?: FileObject;
  };

export type ImageUploadDefaultableProps = Pick<InputCommonProps, "size">;
