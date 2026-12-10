"use client";
import styles from "./FileListBaseline.module.scss";
import { FileListRow } from "./components/Row/FileListRow";
import { UploadButtonArea } from "./components/UploadButtonArea";
import { useContext } from "react";
import { UploadContext } from "@/components/Upload/UploadProvider";
import { sanitizeModuleRootClasses } from "src/utils/cssUtils";

type Props = {
  disabled?: boolean;
  readOnly?: boolean;
};

const FileList = ({ disabled, readOnly }: Props) => {
  const { selectedFiles, size } = useContext(UploadContext);

  const classes = sanitizeModuleRootClasses(styles, undefined, [size]);

  return (
    !!selectedFiles.length && (
      <div className={classes}>
        <div className={styles.files} data-testid="uploadFileList">
          {selectedFiles.map(file => (
            <FileListRow file={file} disabled={disabled} readOnly={readOnly} key={file.id} />
          ))}
        </div>
        {!disabled && !readOnly && <UploadButtonArea />}
      </div>
    )
  );
};

export default FileList;
