"use client";

import styles from "./DropdownMenu.module.scss";
import { createPortal } from "react-dom";
import { PropsWithChildren } from "react";
import { StandardProps } from "../../../types";
import { sanitizeModuleClasses, sanitizeModuleRootClasses } from "../../../../utils/cssUtils";
import { DropdownMenuContext } from "./DropdownMenuContext";
import DropdownItem from "./components/DropdownItem";
import DropdownHeader from "./components/DropdownHeader";
import DropdownButton from "./components/DropdownButton";
import { InternalDropdownMenuProps } from "./types";
import { useSurface } from "../../../motif/context/SurfaceContext";

const DropdownMenuComponent = (props: PropsWithChildren<InternalDropdownMenuProps> & Pick<StandardProps, "className">) => {
  const {
    overlay: { attached, placement, style, overlayRef, insideProps },
    size,
    spacing,
    caretPosition = "end",
    selectable,
    listId,
    noDataText,
    children,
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
          <DropdownMenuContext value={{ size, selectable }}>
            {noDataText ? (
              <li>
                <span className={sanitizeModuleClasses(styles, "item", "noData")}>{noDataText}</span>
              </li>
            ) : (
              children
            )}
          </DropdownMenuContext>
        </ul>
      </div>,
      document.body,
    )
  );
};

DropdownMenuComponent.displayName = "InternalDropdownMenu";

const DropdownMenu = Object.assign(DropdownMenuComponent, { Item: DropdownItem, Header: DropdownHeader, Button: DropdownButton });
export default DropdownMenu;
