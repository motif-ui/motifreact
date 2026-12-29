"use client";

import styles from "./DropdownMenu.module.scss";
import { createPortal } from "react-dom";
import { StandardProps } from "../../../types";
import { sanitizeModuleClasses, sanitizeModuleRootClasses } from "../../../../utils/cssUtils";
import DropdownItem from "./components/DropdownItem";
import DropdownHeader from "./components/DropdownHeader";
import { InternalDropdownMenuProps } from "./types";
import { useSurface } from "../../../motif/context/SurfaceContext";

const DropdownMenu = (props: InternalDropdownMenuProps & Pick<StandardProps, "className">) => {
  const {
    overlay: { attached, placement, style, overlayRef, insideProps, hide },
    items,
    size,
    spacing,
    caretPosition = "end",
    selectable,
    closeOnItemClick,
    listId,
    noDataText,
    className,
    ...rest
  } = props;
  const surface = useSurface();

  const side = placement.startsWith("top") ? "top" : "bottom";
  const classNames = sanitizeModuleRootClasses(styles, className, [size, spacing, side, spacing === "callout" && `caret-${caretPosition}`]);

  return (
    attached &&
    createPortal(
      <div className={classNames} style={style} ref={overlayRef} {...insideProps} {...rest} data-mtf-surface={surface}>
        <ul className={styles.list} id={listId} role={selectable ? "listbox" : undefined}>
          {noDataText ? (
            <li>
              <span className={sanitizeModuleClasses(styles, "item", "noData")}>{noDataText}</span>
            </li>
          ) : (
            items.map(({ header, onClick, ...item }, index) =>
              header ? (
                <DropdownHeader key={index} label={header} />
              ) : (
                <DropdownItem
                  key={index}
                  {...item}
                  size={size}
                  selectable={selectable}
                  onClick={e => {
                    onClick?.(e);
                    closeOnItemClick && hide();
                  }}
                />
              ),
            )
          )}
        </ul>
      </div>,
      document.body,
    )
  );
};

DropdownMenu.displayName = "InternalDropdownMenu";
export default DropdownMenu;
