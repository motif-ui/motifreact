import { createContext } from "react";
import { DropdownMenuContextProps } from "./types";

export const DropdownMenuContext = createContext<DropdownMenuContextProps>({ size: "md" });
