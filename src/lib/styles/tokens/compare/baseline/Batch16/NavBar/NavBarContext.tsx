import { createContext, useContext } from "react";
import {
  NavBarContextProps,
  navBarMenuContextDefaults,
  NavBarMenuContextProps,
} from "src/lib/styles/tokens/compare/baseline/Batch16/NavBar/types";

export const NavBarContext = createContext<NavBarContextProps>({ variant: "neutral" });
export const useNavBarContext = () => useContext(NavBarContext);

export const NavBarMenuContext = createContext<NavBarMenuContextProps>(navBarMenuContextDefaults);
export const useNavBarMenuContext = () => useContext(NavBarMenuContext);
