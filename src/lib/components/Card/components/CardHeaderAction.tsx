"use client";

import styles from "@/components/Card/Card.module.scss";
import IconButton from "@/components/IconButton";
import type { CardDropdownItem, CardHeaderActionProps } from "@/components/Card/types";
import useAnchoredOverlay from "../../../hooks/useAnchoredOverlay";
import { type MouseEvent, useRef } from "react";
import { createPortal } from "react-dom";
import GlobalIconWrapper from "@/components/Motif/GlobalIconWrapper/GlobalIconWrapper";
import { sanitizeModuleClasses } from "../../../../utils/cssUtils";
import { useSurface } from "../../../motif/context/SurfaceContext";

const CardHeaderAction = ({ action: { onClick, icon, items } }: { action: CardHeaderActionProps }) => {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const hasItems = !!items?.length;
  const surface = useSurface();
  const { attached, hide, style, placement, overlayRef, insideProps } = useAnchoredOverlay({
    anchorRef,
    placement: "bottomRight",
    toggleOnAnchorClick: hasItems,
    tabBridge: true,
    closeOnOutsideClick: true,
    closeOnEscape: true,
    inactive: !hasItems,
  });

  const handleItemClick = (item: CardDropdownItem) => (event: MouseEvent<HTMLButtonElement>) => {
    item.onClick?.(event);
    hide();
  };

  const className = sanitizeModuleClasses(styles, "dropdown", placement.startsWith("top") ? "top" : "bottom");

  return (
    <>
      <IconButton ref={anchorRef} name={icon} onClick={onClick} size="xxl" className={styles.action} />
      {hasItems &&
        attached &&
        createPortal(
          <div className={className} style={style} ref={overlayRef} {...insideProps} data-mtf-surface={surface} data-testid="cardDropdown">
            <ul className={styles.dropdownList}>
              {items.map((item, index) => (
                <li key={index}>
                  <button type="button" className={styles.dropdownItem} disabled={item.disabled} onClick={handleItemClick(item)}>
                    {item.icon && <GlobalIconWrapper icon={item.icon} />}
                    {item.label && <span>{item.label}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>,
          document.body,
        )}
    </>
  );
};

export default CardHeaderAction;
