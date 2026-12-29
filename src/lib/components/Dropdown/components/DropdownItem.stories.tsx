import type { Meta, StoryObj } from "@storybook/nextjs";
import Dropdown from "@/components/Dropdown/Dropdown";
import { DropdownMenuItemProps } from "@/components/Dropdown/types";

const meta: Meta<DropdownMenuItemProps> = {
  title: "Components/Dropdown/Dropdown.Item",
  args: {
    label: "Item With Icon",
    header: "Item Header",
    icon: "home",
    action: () => alert("Item Clicked"),
  },
};

export default meta;
type Story = StoryObj<DropdownMenuItemProps>;

export const Primary: Story = {
  render: args => {
    const { header, ...argsWithoutHeader } = args;
    return <Dropdown label="Dropdown Menu" items={[...(header ? [{ header }] : []), { ...argsWithoutHeader }]} />;
  },
};
