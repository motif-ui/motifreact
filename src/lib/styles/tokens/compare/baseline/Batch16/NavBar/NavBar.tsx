"use client";

import styles from "./NavBarBaseline.module.scss";
import { PropsWithRef } from "src/lib/types";
import { NavBarProps } from "./types";
import usePropsWithThemeDefaults from "src/lib/motif/hooks/usePropsWithThemeDefaults";
import { sanitizeModuleRootClasses } from "src/utils/cssUtils";
import { useState } from "react";
import NavBarSearch from "./components/NavBarSearch";
import NavBarButton from "./components/NavBarButton";
import NavBarLogo from "./components/NavBarLogo";
import Menu from "./components/NavBarMenu/Menu";
import { MotifIconButton } from "@/components/Motif/Icon";
import { NavBarContext } from "src/lib/styles/tokens/compare/baseline/Batch16/NavBar/NavBarContext";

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
  return (
    <nav className={classNames} style={style} ref={ref}>
      <NavBarContext value={{ variant }}>
        {mainMenu && (
          <MotifIconButton name="density_medium" size="xl" onClick={() => setMenuCollapsed(p => !p)} className={styles.hamburger} />
        )}
        {(logo || logoSlot) && <NavBarLogo logo={logo}>{logoSlot}</NavBarLogo>}
        <div className={styles.mainMenuContainer}>{mainMenu && <Menu {...mainMenu} main />}</div>
        {search && <NavBarSearch {...search} />}
        {button && <NavBarButton {...button} />}
        {actionMenu && <Menu {...actionMenu} />}
      </NavBarContext>
    </nav>
  );
};

NavBar.displayName = "NavBar";
export default NavBar;
