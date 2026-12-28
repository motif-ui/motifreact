"use client";

import styles from "./AlertModal.module.scss";
import { createPortal } from "react-dom";
import { PropsWithRef } from "../../types";
import { AlertModalProps } from "./types";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import useModalOverlay from "../../hooks/useModalOverlay";
import AlertModalActions from "./components/AlertModalActions";
import AlertModalContent from "./components/AlertModalContent";
import { PageSurface } from "../../motif/context/SurfaceContext";

const AlertModal = (props: PropsWithRef<AlertModalProps, HTMLDivElement>) => {
  const {
    title,
    text,
    icon,
    size = "md",
    open,
    onClose,
    onAfterClose,
    actionButton,
    alternateButton,
    buttonsPosition = "center",
    contentPosition = "center",
    removeBackdrop,
    enableDivider,
    bordered,
    elevated,
    closable,
    variant = "primary",
    ref,
    style,
    className,
  } = usePropsWithThemeDefaults("AlertModal", props);

  const { attached, visible, rootRef, dialogRef, insideProps } = useModalOverlay({
    open: !!open,
    rootRef: ref,
    onClose,
    onAfterClose,
    duration: 300,
    closeOnOutsideClick: closable,
    closeOnEscape: closable,
  });

  const classNames = sanitizeModuleRootClasses(styles, className, [
    visible && "show",
    !removeBackdrop && "backdrop",
    bordered && "bordered",
    elevated && "elevated",
    enableDivider && "withDivider",
    `content_${contentPosition}`,
    `actions_${buttonsPosition}`,
    size,
    variant,
  ]);

  return (
    attached &&
    createPortal(
      <PageSurface>
        <div data-testid="alertModalBackdrop" className={classNames} style={style} ref={rootRef}>
          <div className={styles.alertModalContainer} ref={dialogRef} tabIndex={-1} {...insideProps}>
            <AlertModalContent title={title} text={text} icon={icon} />
            {(actionButton || alternateButton) && (
              <AlertModalActions actionButton={actionButton} alternateButton={alternateButton} variant={variant} />
            )}
          </div>
        </div>
      </PageSurface>,
      document.body,
    )
  );
};

AlertModal.displayName = "AlertModal";
export default AlertModal;
