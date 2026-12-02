import { STATUS } from "@/components/Upload/constants";
import { MotifIconButton } from "@/components/Motif/Icon";
import { memo, useContext } from "react";
import { FileType } from "@/components/Upload/types";
import { UploadContext } from "@/components/Upload/UploadProvider";
import IconButton from "@/components/IconButton";
import { isFileOnServer, isFileReady, toFileValue } from "@/components/Upload/helper";

type Props = {
  file: FileType;
  readOnly?: boolean;
  disabled?: boolean;
  // A hovered row colors its actions: delete danger, the others primary
  hovered?: boolean;
};

export const FileButton = memo(({ file, readOnly, disabled, hovered }: Props) => {
  const {
    removeFiles,
    reUpload,
    abort,
    size,
    uploadProps: { fileAction },
  } = useContext(UploadContext);
  const actionVariant = hovered ? "primary" : "neutral";

  // A disabled list shows no actions; a readOnly one only those that leave the files as they are (download, fileAction)
  return (
    !disabled && (
      <>
        {fileAction && isFileOnServer(file) && (
          <IconButton
            name={fileAction.icon}
            variant={actionVariant}
            size={size}
            onClick={() => fileAction.onClick(toFileValue(file))}
            disabled={!isFileReady(file)}
          />
        )}
        {file.download && isFileOnServer(file) && (
          <MotifIconButton name="download" variant={actionVariant} size={size} onClick={file.download} disabled={!isFileReady(file)} />
        )}
        {!readOnly && (
          <>
            {(file.status === STATUS.UPLOAD_FAIL || file.status === STATUS.ABORT) && (
              <IconButton name="autorenew" variant={actionVariant} size={size} onClick={() => reUpload(file)} />
            )}
            {file.status === STATUS.UPLOADING ? (
              <IconButton name="cancel_outline" variant="neutral" size={size} onClick={() => abort(file)} />
            ) : (
              <IconButton
                name="delete"
                variant={hovered ? "danger" : "neutral"}
                size={size}
                disabled={file.deleting}
                onClick={() => removeFiles([file])}
              />
            )}
          </>
        )}
      </>
    )
  );
});
