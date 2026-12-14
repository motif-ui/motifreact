import styles from "../UploadInput.module.scss";
import { InputState } from "@/components/Upload/types";
import { STATUS } from "@/components/Upload/constants";
import { LabelSuffix } from "@/components/Upload/UploadInput/components/LabelSuffix";
import { useContext, useState } from "react";
import { useMotifContext } from "../../../../motif/context/MotifProvider";
import { InputSize } from "../../../Form/types";
import { UploadContext } from "@/components/Upload/UploadProvider";
import ProgressBar from "@/components/ProgressBar";
import { sanitizeModuleClasses } from "../../../../../utils/cssUtils";
import { isFileOnServer } from "@/components/Upload/helper";

type Props = {
  disabled?: boolean;
  size: InputSize;
  inputState: InputState;
  errors?: string[];
  error?: boolean;
  success?: boolean;
  readOnly?: boolean;
};

export const LabelArea = (props: Props) => {
  const { disabled, success, error, errors, size, inputState, readOnly } = props;
  const {
    selectedFiles,
    uploadProps: { autoUpload, fileAction },
    browse,
  } = useContext(UploadContext);
  const { t } = useMotifContext();
  const [hovered, setHovered] = useState(false);

  const progress = selectedFiles.filter(f => f.status === STATUS.UPLOADING)[0]?.progress || 0;
  const uploading = selectedFiles.some(f => f.status === STATUS.UPLOADING);
  const noFiles = !selectedFiles.length;
  const text = noFiles
    ? t("upload.selectFile")
    : selectedFiles.length === 1
      ? selectedFiles[0]?.file.name
      : selectedFiles.length && selectedFiles.every(f => f.status === STATUS.SUCCESS)
        ? t("upload.filesUploaded", { count: selectedFiles.length })
        : t("upload.filesSelected", { count: selectedFiles.length });

  const aboutToUpload = autoUpload && !!selectedFiles.length && selectedFiles.every(f => f.status === STATUS.IDLE);

  const suffixType: LabelSuffix = errors?.length ? "errorTooltip" : error ? "error" : success ? "success" : null;
  const enableDelete = !disabled && !readOnly && (!!errors?.length || (inputState !== "noFile" && inputState !== "uploading"));
  const enableDownload = !disabled && selectedFiles.some(f => !!f.download && isFileOnServer(f));
  const enableAction = !disabled && !!fileAction && selectedFiles.some(isFileOnServer);
  const showLabelSuffix = !!(suffixType || enableDelete || enableDownload || enableAction);
  const buttonDisabled = disabled || (inputState !== "noFile" && inputState !== "uploading");

  const wrapperClassNames = sanitizeModuleClasses(
    styles,
    "labelArea",
    disabled ? "disabled" : error || errors?.length ? "error" : success && "success",
  );

  const classNames = sanitizeModuleClasses(styles, "label", noFiles && "placeholder", disabled ? "disabled" : readOnly && "readOnly");
  return (
    <div className={wrapperClassNames} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      {aboutToUpload || uploading ? (
        <ProgressBar progress={progress} size="sm" variant="primary" className={styles.progress} />
      ) : (
        <>
          {/* The browse button is the keyboard path: one tab stop for one action */}
          <button className={classNames} onClick={browse} disabled={buttonDisabled} type="button" tabIndex={-1}>
            {text}
          </button>
          {showLabelSuffix && (
            <LabelSuffix
              size={size}
              errors={errors}
              labelSuffix={suffixType}
              enableDelete={enableDelete}
              enableDownload={enableDownload}
              enableAction={enableAction}
              hovered={hovered}
            />
          )}
        </>
      )}
    </div>
  );
};
