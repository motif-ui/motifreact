"use client";
import { PropsWithRef } from "src/lib/types";
import { UploadProvider } from "@/components/Upload/UploadProvider";
import ImageDragArea from "./components/ImageDragArea";
import { MIME_TYPES } from "@/components/Upload/constants";
import { ImageUploadProps } from "./types";
import usePropsWithThemeDefaults from "src/lib/motif/hooks/usePropsWithThemeDefaults";
import { mapExternalValue } from "@/components/Upload/helper";

const ImageUpload = (props: PropsWithRef<ImageUploadProps, HTMLDivElement>) => {
  const { size, style, ref, className, value: externalValue, ...rest } = usePropsWithThemeDefaults("ImageUpload", props);
  const mappedValue = mapExternalValue(externalValue ? [externalValue] : undefined);

  return (
    <UploadProvider props={{ ...rest, accept: MIME_TYPES.IMAGE, maxFile: 1 }} size={size} value={mappedValue}>
      <ImageDragArea ref={ref} style={style} className={className} />
    </UploadProvider>
  );
};

ImageUpload.displayName = "ImageUpload";
export default ImageUpload;
