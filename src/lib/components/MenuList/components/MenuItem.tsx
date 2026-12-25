import { KeyboardEvent, MouseEvent } from "react";
import { useContext, useRef } from "react";
import styles from "../MenuList.module.scss";
import GlobalIconWrapper from "../../Motif/GlobalIconWrapper/GlobalIconWrapper";
import { MenuListContext } from "@/components/MenuList/MenuListContext";
import { MenuItemCommonProps } from "@/components/MenuList/types";
import Tooltip from "@/components/Tooltip";
import useOutsideClick from "../../../hooks/useOutsideClick";
import { MotifIcon } from "@/components/Motif/Icon";
import { sanitizeModuleClasses } from "../../../../utils/cssUtils";
import Chip from "@/components/Chip";

const MenuItem = (props: MenuItemCommonProps) => {
  const { label, icon, active, disabled, href, targetBlank, items, action, level, id, chip, divider } = props;
  const { collapsed, setOpenSubmenus, openSubmenus } = useContext(MenuListContext);

  const toggleSubMenu = (id: string) =>
    setOpenSubmenus(prev => (prev.some(i => i.startsWith(id)) ? prev.filter(i => !i.startsWith(id)) : [...prev, id]));

  const subMenuOpen = items && openSubmenus.includes(id);
  const menuRef = useRef<HTMLLIElement>(null);
  const subMenuRef = useOutsideClick<HTMLDivElement>(() => {
    collapsed && setOpenSubmenus([]);
  }, [menuRef]);

  const mainMenuItem = level === 0;
  const subMenuItem = level > 0;
  const nestedSubMenuItem = level > 1;

  const classNames = sanitizeModuleClasses(
    styles,
    "menuItem",
    collapsed ? "collapsed" : "expanded",
    mainMenuItem && "mainMenuItem",
    subMenuItem && "subMenuItem",
    active && !disabled && "active",
    disabled && "disabled",
    subMenuOpen && "subMenuOpen",
    nestedSubMenuItem && "nestedSubMenuItem",
  );

  const clickHandler = items
    ? (e: MouseEvent<HTMLAnchorElement>) => {
        action?.(e);
        toggleSubMenu(id);
      }
    : action;

  // An item without a link is a button: focusable, and like a native one Enter clicks on key down, Space on key up
  const isButton = !href && !!clickHandler;
  const keyDownHandler = (e: KeyboardEvent<HTMLAnchorElement>) => {
    e.key === " " && e.preventDefault();
    e.key === "Enter" && e.currentTarget.click();
  };
  const keyUpHandler = (e: KeyboardEvent<HTMLAnchorElement>) => e.key === " " && e.currentTarget.click();

  const itemAttributes = disabled
    ? { "aria-disabled": true }
    : {
        ...(href && { href }),
        ...(href && targetBlank && { target: "_blank" }),
        ...(isButton && { role: "button", tabIndex: 0, onKeyDown: keyDownHandler, onKeyUp: keyUpHandler }),
        ...(items && { "aria-expanded": !!subMenuOpen }),
        ...(active && { "aria-current": "page" as const }),
        onClick: clickHandler,
      };

  const menuItemElement = (
    <a className={classNames} {...itemAttributes}>
      {icon && <GlobalIconWrapper icon={icon} size="md" />}
      {(subMenuItem || !collapsed) && (
        <>
          <span className={styles.label}>
            {label}
            {chip && <Chip variant={chip.variant} label={chip.label} size="xs" />}
          </span>
          {items && <MotifIcon name="keyboard_arrow_down" size="md" className={styles.arrowIcon} />}
        </>
      )}
    </a>
  );

  const maybeWithTooltip =
    collapsed && mainMenuItem && !subMenuOpen ? (
      <Tooltip text={label} position="right">
        {menuItemElement}
      </Tooltip>
    ) : (
      menuItemElement
    );

  const containerClassNames = sanitizeModuleClasses(styles, "menuItemContainer", divider && "withDivider");
  const subMenuClassNames = sanitizeModuleClasses(styles, "subMenu", level === 0 && "firstLevel");

  return (
    <li className={containerClassNames} ref={menuRef}>
      {maybeWithTooltip}
      {subMenuOpen && (
        <div ref={subMenuRef}>
          <ul className={subMenuClassNames}>
            {items.map((item, index) => (
              <MenuItem key={index} {...item} level={level + 1} id={`${id}-${index}`} />
            ))}
          </ul>
        </div>
      )}
    </li>
  );
};

export default MenuItem;
