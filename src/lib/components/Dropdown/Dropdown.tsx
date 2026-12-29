"use client";

import { PropsWithRef } from "../../types";
import { DropdownProps } from "@/components/Dropdown/types";
import DropdownButton from "@/components/Dropdown/components/DropdownButton";
import DropdownMenu from "@/components/Motif/DropdownMenu/DropdownMenu";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";
import styles from "@/components/Dropdown/Dropdown.module.scss";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { useMemo, useRef } from "react";
import { DropdownContext } from "@/components/Dropdown/context/DropdownContext";
import useAnchoredOverlay from "../../hooks/useAnchoredOverlay";
import { mergeRefs } from "../../../utils/reactUtils";

const Dropdown = (props: PropsWithRef<DropdownProps, HTMLButtonElement>) => {
  const {
    size = "md",
    disabled,
    label,
    icon,
    pill,
    variant = "neutral",
    shape = "solid",
    spacing = "callout",
    items,
    removeCaret,
    ref,
    overlayRef,
    style,
    className,
  } = usePropsWithThemeDefaults("Dropdown", props);

  const anchorRef = useRef<HTMLButtonElement>(null);
  const overlay = useAnchoredOverlay({
    anchorRef,
    overlayRef,
    placement: "bottomRight",
    toggleOnAnchorClick: true,
    tabBridge: true,
    closeOnOutsideClick: true,
    closeOnEscape: true,
    inactive: disabled,
  });
  const mergedRef = useMemo(() => mergeRefs(anchorRef, ref), [ref]);

  const buttonClassNames = sanitizeModuleRootClasses(styles, className, [size, shape, variant, overlay.open && "open", pill && "pill"]);
  const menuItems = items.map(({ action, ...item }) => ({ ...item, onClick: action }));

  return (
    <DropdownContext value={{ size, disabled }}>
      <DropdownButton className={buttonClassNames} style={style} label={label} icon={icon} removeCaret={removeCaret} ref={mergedRef} />
      <DropdownMenu overlay={overlay} items={menuItems} size={size} spacing={spacing} closeOnItemClick data-testid="dropdown-menu" />
    </DropdownContext>
  );
};

Dropdown.displayName = "Dropdown";
export default Dropdown;
