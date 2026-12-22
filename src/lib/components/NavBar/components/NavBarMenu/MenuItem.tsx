import styles from "../../NavBar.module.scss";
import GlobalIconWrapper from "../../../Motif/GlobalIconWrapper/GlobalIconWrapper";
import { MotifIcon } from "@/components/Motif/Icon";
import { type KeyboardEvent, type MouseEvent, useId } from "react";
import SubMenu from "./SubMenu";
import { sanitizeModuleClasses } from "src/utils/cssUtils.ts";
import { MenuItemProps } from "./types";
import { useNavBarMenuContext } from "@/components/NavBar/NavBarContext";

const MenuItem = (props: MenuItemProps) => {
  const { onClick, items, label, icon, href, target, active } = props;
  const id = useId();
  const { isOpen, toggleMenu, closeAll } = useNavBarMenuContext();

  // Without a link the item is still reachable with the keyboard: Enter on key down, Space on key up, like a button
  const keyDownHandler = (e: KeyboardEvent<HTMLAnchorElement>) => {
    e.key === " " && e.preventDefault();
    e.key === "Enter" && e.currentTarget.click();
  };
  const keyUpHandler = (e: KeyboardEvent<HTMLAnchorElement>) => e.key === " " && e.currentTarget.click();

  const clickHandler = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    items?.length ? toggleMenu(id) : closeAll();
  };

  const className = sanitizeModuleClasses(styles, "menuBarItem", active && "active");
  return (
    <li role="none" className={className}>
      <a
        role="menuitem"
        onClick={clickHandler}
        {...{ href, target }}
        {...(!href && { tabIndex: 0, onKeyDown: keyDownHandler, onKeyUp: keyUpHandler })}
        {...(items?.length && { "aria-haspopup": "menu" as const, "aria-expanded": isOpen(id) })}
        {...(active && { "aria-current": "page" as const })}
      >
        {icon && <GlobalIconWrapper icon={icon} size="md" />}
        <span className={styles.label}>{label}</span>
        {items && <MotifIcon name="keyboard_arrow_down" size="md" className={styles.dropdown} />}
      </a>
      {items && isOpen(id) && <SubMenu items={items.map(i => ({ ...i, parentId: id }))} />}
    </li>
  );
};

export default MenuItem;
