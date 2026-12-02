import styles from "../../FileList.module.scss";
import { MotifIcon } from "@/components/Motif/Icon";
import { FileLabel } from "@/components/Upload/UploadFileList/components/Row/FileLabel";
import { FileButton } from "@/components/Upload/UploadFileList/components/Row/FileButton";
import { FileType } from "@/components/Upload/types";
import { memo, useContext, useState } from "react";
import { UploadContext } from "@/components/Upload/UploadProvider";
import { sanitizeModuleClasses } from "../../../../../../utils/cssUtils";
import { largerIconSize } from "@/components/Upload/helper";

type Props = {
  file: FileType;
  disabled?: boolean;
  readOnly?: boolean;
};

export const FileListRow = memo(({ file, disabled, readOnly }: Props) => {
  const { size } = useContext(UploadContext);
  const [hovered, setHovered] = useState(false);

  const classes = sanitizeModuleClasses(styles, "fileRow", disabled ? "disabled" : readOnly && "readOnly");

  return (
    <div className={classes} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <MotifIcon size={largerIconSize(size)} name="attach_file" className={styles.icon} />
      <FileLabel file={file} />
      <FileButton file={file} readOnly={readOnly} disabled={disabled} hovered={hovered} />
    </div>
  );
});
