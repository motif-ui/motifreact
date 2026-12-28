"use client";

import styles from "./NavBar.module.scss";
import { PropsWithRef } from "../../types";
import { NavBarProps } from "./types";
import usePropsWithThemeDefaults from "../../motif/hooks/usePropsWithThemeDefaults";
import { sanitizeModuleRootClasses } from "../../../utils/cssUtils";
import { useState } from "react";
import NavBarSearch from "./components/NavBarSearch";
import NavBarButton from "./components/NavBarButton";
import NavBarLogo from "./components/NavBarLogo";
import Menu from "./components/NavBarMenu/Menu";
import { MotifIcon } from "@/components/Motif/Icon";
import { NavBarContext } from "@/components/NavBar/NavBarContext";
import { SurfaceProvider } from "../../motif/context/SurfaceContext";

const NavBar = (props: PropsWithRef<NavBarProps, HTMLElement>) => {
  const {
    variant = "neutral",
    elevated,
    ref,
    className,
    style,
    logo,
    logoSlot,
    search,
    button,
    mainMenu,
    actionMenu,
  } = usePropsWithThemeDefaults("NavBar", props);
  const [menuCollapsed, setMenuCollapsed] = useState(true);

  const classNames = sanitizeModuleRootClasses(styles, className, [variant, elevated && "elevated", menuCollapsed && "menuCollapsed"]);
  const surface = variant === "opposite" ? "opposite" : undefined;
  return (
    <nav className={classNames} style={style} ref={ref} data-mtf-surface={surface}>
      <SurfaceProvider surface={surface}>
        <NavBarContext value={{ variant }}>
          {mainMenu && (
            <button
              type="button"
              className={styles.hamburger}
              onClick={() => setMenuCollapsed(p => !p)}
              aria-label={menuCollapsed ? "Open menu" : "Close menu"}
              aria-expanded={!menuCollapsed}
              data-testid="navBarHamburger"
            >
              <MotifIcon name="density_medium" size="xl" />
            </button>
          )}
          {(logo || logoSlot) && <NavBarLogo logo={logo}>{logoSlot}</NavBarLogo>}
          <div className={styles.mainMenuContainer}>{mainMenu && <Menu {...mainMenu} main />}</div>
          {search && <NavBarSearch {...search} />}
          {button && <NavBarButton {...button} />}
          {actionMenu && <Menu {...actionMenu} />}
        </NavBarContext>
      </SurfaceProvider>
    </nav>
  );
};

NavBar.displayName = "NavBar";
export default NavBar;
