import styles from "../MenuList.module.scss";
import { MainMenuProps, SubMenuItemProps } from "@/components/MenuList/types";
import { useContext, useLayoutEffect } from "react";
import { MenuListContext } from "@/components/MenuList/MenuListContext";
import MenuItem from "@/components/MenuList/components/MenuItem";
import { PropsWithRef } from "../../../types";
import { sanitizeModuleRootClasses } from "../../../../utils/cssUtils";
import { MotifIcon } from "@/components/Motif/Icon";
import { SurfaceProvider } from "../../../motif/context/SurfaceContext";

const MainMenu = (props: PropsWithRef<MainMenuProps, HTMLDivElement>) => {
  const { items, logo, footer, enableCollapseButton, ref, className, style, size } = props;
  const { collapsed, setOpenSubmenus, type, variant, toggle } = useContext(MenuListContext);

  const searchActiveSubmenuTree = (items: SubMenuItemProps[], parentMenuId: string): string[] =>
    items.flatMap((item, index) => {
      const id = `${parentMenuId}-${index}`;
      const childIds: string[] = item.items?.length ? searchActiveSubmenuTree(item.items, id) : [];
      return item.active || childIds.length ? [id, ...childIds] : childIds;
    });

  // Expanded, the active item's submenus are open; collapsed, none is: they would show beside the menu on their own.
  // A layout effect, so they close before the collapsed menu is painted (no frame with them open)
  useLayoutEffect(() => {
    setOpenSubmenus(collapsed ? [] : searchActiveSubmenuTree(items, "0"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collapsed]);

  const maybeLogoContainer = (!collapsed && logo) || enableCollapseButton;

  const classNames = sanitizeModuleRootClasses(styles, className, [variant, collapsed && "collapsed", size, type]);
  const surface = variant === "opposite" ? "opposite" : undefined;

  return (
    <div className={classNames} ref={ref} style={style} data-mtf-surface={surface}>
      <SurfaceProvider surface={surface}>
        {maybeLogoContainer && (
          <div className={styles.logoContainer}>
            {logo && !collapsed && <img src={logo} alt="logo" className={styles.logo} />}
            {enableCollapseButton && (
              <button
                type="button"
                className={styles.collapseButton}
                onClick={() => toggle()}
                aria-label={collapsed ? "Expand menu" : "Collapse menu"}
                aria-expanded={!collapsed}
                data-testid="menuListCollapseButton"
              >
                <MotifIcon name="density_medium" size="xl" />
              </button>
            )}
          </div>
        )}
        <ul className={styles.mainMenu}>
          {items.map((item, index) => (
            <MenuItem {...item} key={index} level={0} id={`0-${index}`} />
          ))}
        </ul>
        {!collapsed && (typeof footer === "string" ? <div className={styles.footerText}>{footer}</div> : footer)}
      </SurfaceProvider>
    </div>
  );
};

export default MainMenu;
