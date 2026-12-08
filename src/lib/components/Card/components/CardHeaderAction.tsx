"use client";

import styles from "@/components/Card/Card.module.scss";
import IconButton from "@/components/IconButton";
import { type CardDropdownItem, CardHeaderActionProps } from "@/components/Card/types.ts";
import useAnchoredOverlay from "src/lib/hooks/useAnchoredOverlay";
import { type MouseEvent, useRef } from "react";
import { createPortal } from "react-dom";
import GlobalIconWrapper from "@/components/Motif/GlobalIconWrapper/GlobalIconWrapper.tsx";
import { sanitizeModuleClasses } from "src/utils/cssUtils.ts";

const CardHeaderAction = ({ action: { onClick, icon, items } }: { action: CardHeaderActionProps }) => {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const { attached, hide, style, placement, overlayRef, insideProps } = useAnchoredOverlay({
    anchorRef,
    placement: "bottomRight",
    toggleOnAnchorClick: !!items,
    tabBridge: true,
    closeOnOutsideClick: true,
    closeOnEscape: true,
    inactive: !items,
  });

  const handleItemClick = (item: CardDropdownItem) => (event: MouseEvent<HTMLButtonElement>) => {
    item.onClick?.(event);
    hide();
  };

  const className = sanitizeModuleClasses(styles, "dropdown", placement.startsWith("top") ? "top" : "bottom");

  return (
    <>
      <IconButton ref={anchorRef} name={icon} onClick={onClick} size="xxl" className={styles.action} />
      {items &&
        attached &&
        createPortal(
          <div className={className} style={style} ref={overlayRef} {...insideProps} data-testid="cardDropdown">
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
