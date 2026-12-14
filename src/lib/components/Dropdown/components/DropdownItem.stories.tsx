import type { Meta, StoryObj } from "@storybook/nextjs";
import DropdownMenuItem from "@/components/Dropdown/components/DropdownMenuItem";
import Dropdown from "@/components/Dropdown/Dropdown";

const meta: Meta<typeof DropdownMenuItem> = {
  title: "Components/Dropdown/Dropdown.Item",
  component: DropdownMenuItem,
  args: {
    label: "Item With Icon",
    header: "Item Header",
    icon: "home",
    action: () => alert("Item Clicked"),
  },
};

export default meta;
type Story = StoryObj<typeof DropdownMenuItem>;

export const Primary: Story = {
  render: args => {
    const { header, ...argsWithoutHeader } = args;
    return <Dropdown label="Dropdown Menu" items={[...(header ? [{ header }] : []), { ...argsWithoutHeader }]} />;
  },
};
