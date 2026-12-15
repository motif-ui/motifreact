"use client";

import styles from "./Popover.module.scss";
import { createPortal } from "react-dom";
import { PropsWithRefAndChildren } from "../../types";
import useAnchoredOverlay from "../../hooks/useAnchoredOverlay";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";
import { PopoverProps } from "./types";
import { SurfaceProvider, useSurface } from "../../motif/context/SurfaceContext";

const Popover = (props: PropsWithRefAndChildren<PopoverProps, HTMLDivElement>) => {
  const {
    anchorRef,
    children,
    open,
    defaultOpen,
    onClose,
    closeOnOutsideClick,
    closeOnEscape,
    closeOnScroll,
    placeOn = "bottom",
    spacing = "callout",
    elevated,
    inverseColors,
    ref,
    className,
    style,
  } = usePropsWithThemeDefaults("Popover", props);
  const uncontrolled = open === undefined;
  // inverseColors, else the surface of the area it opens from
  const inheritedSurface = useSurface();
  const surface = inverseColors ? "opposite" : inheritedSurface;
  const {
    attached,
    visible,
    style: positionStyle,
    placement,
    overlayRef: popoverRef,
    insideProps,
  } = useAnchoredOverlay({
    anchorRef,
    overlayRef: ref,
    placement: placeOn,
    limitWidth: true,
    toggleOnAnchorClick: uncontrolled,
    open,
    defaultOpen,
    onClose,
    duration: 300,
    closeOnOutsideClick: closeOnOutsideClick ?? uncontrolled,
    closeOnEscape: closeOnEscape ?? uncontrolled,
    closeOnScroll,
  });

  const caretSpot = placeOn.endsWith("Left") ? "caretLeft" : placeOn.endsWith("Right") ? "caretRight" : "caretCenter";
  const classNames = sanitizeModuleRootClasses(styles, className, [
    spacing,
    placement,
    caretSpot,
    visible && "visible",
    elevated && "elevated",
    typeof children === "string" && "justText",
  ]);

  return (
    attached &&
    createPortal(
      <div className={classNames} style={{ ...style, ...positionStyle }} ref={popoverRef} data-testid="popover" {...insideProps}>
        <div className={styles.popover} data-mtf-surface={surface}>
          <SurfaceProvider surface={surface}>{children}</SurfaceProvider>
        </div>
      </div>,
      document.body,
    )
  );
};

export default Popover;
