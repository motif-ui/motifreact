import { createContext } from "react";
import { menuListContextDefaultValues, MenuListContextProps } from "./types";

export const MenuListContext = createContext<MenuListContextProps>(menuListContextDefaultValues);
