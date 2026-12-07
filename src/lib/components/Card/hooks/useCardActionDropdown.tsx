"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import type { MouseEvent } from "react";
import styles from "../Card.module.scss";
import { sanitizeModuleClasses } from "../../../../utils/cssUtils";
import GlobalIconWrapper from "../../Motif/GlobalIconWrapper/GlobalIconWrapper";
import useAnchoredOverlay from "../../../hooks/useAnchoredOverlay";
import type { CardDropdownItem } from "../types";

const useCardActionDropdown = (items?: CardDropdownItem[]) => {
  const actionRef = useRef<HTMLButtonElement>(null);
  const { attached, hide, style, placement, overlayRef, insideProps } = useAnchoredOverlay({
    anchorRef: actionRef,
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

  const dropdown =
    items &&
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
    );

  return { actionRef, dropdown };
};

export default useCardActionDropdown;
