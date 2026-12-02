import styles from "../../FileListBaseline.module.scss";
import { MotifIcon } from "@/components/Motif/Icon";
import { FileLabel } from "./FileLabel";
import { FileButton } from "./FileButton";
import { FileType } from "@/components/Upload/types";
import { memo, useContext } from "react";
import { UploadContext } from "@/components/Upload/UploadProvider";
import { sanitizeModuleClasses } from "src/utils/cssUtils";

type Props = {
  file: FileType;
  disabled?: boolean;
  readOnly?: boolean;
};

export const FileListRow = memo(({ file, disabled, readOnly }: Props) => {
  const { size } = useContext(UploadContext);
  const iconSize = size === "xs" ? "sm" : size === "sm" ? "md" : size === "lg" ? "xl" : "lg";

  const classes = sanitizeModuleClasses(styles, "fileRow", disabled && "disabled");

  return (
    <div className={classes}>
      <MotifIcon size={iconSize} name="attach_file" variant="neutral" className={styles.icon} />
      <FileLabel file={file} />
      <FileButton file={file} readOnly={readOnly} disabled={disabled} />
    </div>
  );
});
