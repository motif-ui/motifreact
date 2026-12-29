"use client";

import styles from "@/components/Card/Card.module.scss";
import IconButton from "@/components/IconButton";
import type { CardHeaderActionProps } from "@/components/Card/types";
import useAnchoredOverlay from "../../../hooks/useAnchoredOverlay";
import { useRef } from "react";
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

  return (
    <>
      <IconButton ref={anchorRef} name={icon} onClick={onClick} size="xxl" className={styles.action} />
      {hasItems && (
        <DropdownMenu
          overlay={overlay}
          items={items}
          size="md"
          spacing="callout"
          caretPosition="center"
          closeOnItemClick
          data-testid="cardDropdown"
        />
      )}
    </>
  );
};

export default CardHeaderAction;
