import styles from "../InputFile.module.scss";
import { MotifIcon, MotifIconButton } from "@/components/Motif/Icon";
import Tooltip from "@/components/Tooltip";
import { useMotifContext } from "../../../motif/context/MotifProvider.tsx";
import { sanitizeModuleClasses } from "../../../../utils/cssUtils.ts";
import { InputSize } from "../../Form/types.ts";
import { FileType } from "@/components/Upload/types.ts";

type Props = {
  files: FileType[];
  disabled?: boolean;
  size: InputSize;
  errors: string[];
  error?: boolean;
  success?: boolean;
  placeholder?: string;
  onBrowse: () => void;
  onClear: () => void;
};

export const LabelArea = (props: Props) => {
  const { files, errors, size, disabled, placeholder, error, success, onBrowse, onClear } = props;
  const { t } = useMotifContext();

  const noFiles = !files.length;
  const text = noFiles
    ? (placeholder ?? t("upload.selectFile"))
    : files.length === 1
      ? files[0].file.name
      : t("upload.filesSelected", { count: files.length });
  const enableDelete = !disabled && !noFiles;

  const classNames = sanitizeModuleClasses(styles, "label", noFiles && "placeholder", disabled && "disabled");

  return (
    <div className={styles.labelArea}>
      <button className={classNames} onClick={onBrowse} disabled={disabled} type="button">
        {text}
      </button>
      {(enableDelete || error || success || !!errors.length) && (
        <div className={styles.labelSuffixWrapper}>
          {enableDelete && <MotifIconButton onClick={onClear} name="delete" size={size} />}
          {errors.length ? (
            <Tooltip text={errors.join("\n\n")} position="bottomRight" size={size}>
              <MotifIcon name="error" size={size} variant="danger" />
            </Tooltip>
          ) : error ? (
            <MotifIcon name="error" size={size} variant="danger" />
          ) : (
            success && <MotifIcon name="check_circle" size={size} variant="success" />
          )}
        </div>
      )}
    </div>
  );
};
