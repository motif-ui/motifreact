import type { Meta, StoryObj } from "@storybook/nextjs";
import MenuItem from "@/components/MenuList/components/MenuItem";
import MenuList from "@/components/MenuList/MenuList";
import { MainMenuItemProps } from "src/lib/components/MenuList/types";

const meta: Meta<typeof MenuItem> = {
  title: "Components/MenuList/MenuList.Item",
  component: MenuItem,
  argTypes: {
    id: { table: { disable: true } },
    level: { table: { disable: true } },
    subMenuRenderer: { table: { disable: true } },
    chip: {
      control: { type: "boolean" },
      mapping: { false: undefined, true: { label: "New", variant: "success" } },
    },
    items: {
      control: { type: "boolean" },
      mapping: {
        false: undefined,
        true: [
          { label: "Sub Item 1", href: "/" },
          { label: "Sub Item 2", href: "/" },
        ],
      },
    },
  },
  args: {
    label: "Home",
    icon: "home",
    href: "https://motif-ui.com",
  },
};

export default meta;
type Story = StoryObj<MainMenuItemProps>;

export const Primary: Story = {
  render: args => <MenuList items={[args, { label: "Settings", icon: "settings" }]} />,
};
