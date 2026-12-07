import styles from "../UploadDragger.module.scss";
import { MotifIcon } from "@/components/Motif/Icon";
import { useContext, useEffect, useMemo, useRef } from "react";
import { useMotifContext } from "../../../../motif/context/MotifProvider";
import { useUploadDragDrop } from "@/components/Upload/hooks/useUploadDragDrop";
import { MESSAGE, STATUS } from "@/components/Upload/constants";
import { isFileFailed } from "@/components/Upload/helper";
import { formatBytes } from "../../../../../utils/utils";
import { UploadContext } from "@/components/Upload/UploadProvider";
import { sanitizeModuleClasses } from "../../../../../utils/cssUtils";
import useDeepCompareEffect from "use-deep-compare-effect";
import { InputValue } from "../../../Form/types";

type Props = {
  disabled?: boolean;
  readOnly?: boolean;
  error?: boolean;
  success?: boolean;
  onChange?: (value?: InputValue) => void;
  onError?: (errors: string[]) => void;
};

const DragArea = (props: Props) => {
  const { disabled, readOnly, error, success, onChange, onError } = props;
  const {
    selectedFiles,
    uploadProps: { maxSize, maxFile },
    addNewFiles,
    browse,
  } = useContext(UploadContext);
  const { t } = useMotifContext();

  const isFirstRun = useRef(true);

  const isMaxFileReached = selectedFiles.filter(f => f.status !== STATUS.CHECK_FAIL).length >= maxFile;

  const isDisabled = disabled || readOnly || isMaxFileReached;

  const { handleDragOver, handleDragLeave, hovered, handleDrop } = useUploadDragDrop({
    disabled: isDisabled,
    onNewFilesAdded: addNewFiles,
  });

  const classes = sanitizeModuleClasses(
    styles,
    "dragArea",
    hovered && "onDrag",
    !!selectedFiles.length && "flatBottom",
    disabled ? "disabled" : readOnly ? "readOnly" : isDisabled && "inactive",
    error ? "error" : success && "success",
  );

  const infoCount = Math.max(maxFile, 0);
  const infoMessage = maxSize
    ? t(MESSAGE.DRAGGER_INFO_WITH_SIZE, { count: infoCount, maxSize: formatBytes(maxSize) })
    : t(MESSAGE.DRAGGER_INFO, { count: infoCount });

  const selectedFilesEqualityString = selectedFiles
    .map(f => f.id + f.file.name + f.file.size + f.file.type + f.status + (f.messages?.join("") || ""))
    .join(",");

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    onChange?.(selectedFiles);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onChange, selectedFilesEqualityString]);

  const errors = useMemo(
    () =>
      selectedFiles.reduce(
        (acc, file) =>
          isFileFailed(file) && file.messages?.length
            ? [...acc, ...file.messages.reduce((messages, err) => (!acc.includes(err) ? [...messages, err] : messages), [] as string[])]
            : acc,
        [] as string[],
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedFilesEqualityString],
  );

  useDeepCompareEffect(() => {
    errors.length && onError?.(errors);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errors]);

  return (
    <div
      className={classes}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      {...(!isDisabled && { onClick: browse })}
    >
      <MotifIcon name="upload_file" className={styles.dragIcon} />
      <div className={styles.dragTextGroup}>
        <span className={styles.dragText}>{t(MESSAGE.PLEASE_CLICK_OR_DROP, { count: maxFile })}</span>
        <span className={styles.dragInfo}>{infoMessage}</span>
      </div>
    </div>
  );
};

export default DragArea;
