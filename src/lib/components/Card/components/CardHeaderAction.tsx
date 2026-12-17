"use client";

import styles from "@/components/Card/Card.module.scss";
import IconButton from "@/components/IconButton";
import type { CardDropdownItem, CardHeaderActionProps } from "@/components/Card/types";
import useAnchoredOverlay from "../../../hooks/useAnchoredOverlay";
import { type MouseEvent, useRef } from "react";
import DropdownMenu from "@/components/Motif/DropdownMenu/DropdownMenu";

const CardHeaderAction = ({ action: { onClick, icon, items } }: { action: CardHeaderActionProps }) => {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const hasItems = !!items?.length;
  const overlay = useAnchoredOverlay({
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
    overlay.hide();
  };

  return (
    <>
      <IconButton ref={anchorRef} name={icon} onClick={onClick} size="xxl" className={styles.action} />
      {hasItems && (
        <DropdownMenu overlay={overlay} size="md" spacing="callout" caretPosition="center" data-testid="cardDropdown">
          {items.map((item, index) => (
            <DropdownMenu.Item key={index} label={item.label} icon={item.icon} disabled={item.disabled} onClick={handleItemClick(item)} />
          ))}
        </DropdownMenu>
      )}
    </>
  );
};

export default CardHeaderAction;
