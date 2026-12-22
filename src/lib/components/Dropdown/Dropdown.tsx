"use client";

import { PropsWithRef } from "../../types";
import { DropdownProps } from "@/components/Dropdown/types";
import InternalDropdownMenu from "@/components/Motif/DropdownMenu/DropdownMenu";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { useMemo, useRef } from "react";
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

  return (
    <>
      <InternalDropdownMenu.Button
        size={size}
        shape={shape}
        variant={variant}
        pill={pill}
        open={overlay.open}
        disabled={disabled}
        label={label}
        icon={icon}
        removeCaret={removeCaret}
        ref={mergedRef}
        className={className}
        style={style}
      />
      <InternalDropdownMenu overlay={overlay} size={size} spacing={spacing} data-testid="dropdown-menu">
        {items.map((item, index) =>
          item.header ? (
            <InternalDropdownMenu.Header key={index} label={item.header} />
          ) : (
            <InternalDropdownMenu.Item
              key={index}
              label={item.label}
              icon={item.icon}
              iconColor={item.iconColor}
              disabled={item.disabled}
              onClick={e => {
                item.action?.(e);
                overlay.hide();
              }}
            />
          ),
        )}
      </InternalDropdownMenu>
    </>
  );
};

Dropdown.displayName = "Dropdown";
export default Dropdown;
