import Button from "@/components/Button";
import { MouseEvent } from "react";
import type { IconGlobalType } from "../../../types";
import { useNavBarContext } from "@/components/NavBar/NavBarContext";

export type NavBarButtonProps = {
  label?: string;
  icon?: IconGlobalType;
  pill?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
};

const NavBarButton = (props: NavBarButtonProps) => {
  const { label, icon, pill, onClick } = props;
  const { variant } = useNavBarContext();
  return (
    <Button
      size="md"
      shape="solid"
      variant={variant === "neutral" || variant === "opposite" ? "primary" : "neutral"}
      label={label}
      onClick={onClick}
      icon={icon}
      pill={pill}
    />
  );
};
export default NavBarButton;
