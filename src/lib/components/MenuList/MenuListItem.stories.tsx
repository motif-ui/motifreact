import type { Meta, StoryObj } from "@storybook/nextjs";
import MenuItem from "@/components/MenuList/components/MenuItem";
import MenuList from "@/components/MenuList/MenuList";
import { MainMenuItemProps } from "@/components/MenuList/types";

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
  },
  args: {
    label: "Home",
    icon: "home",
    href: "/",
  },
};

export default meta;
type Story = StoryObj<typeof MenuItem>;

export const Primary: Story = {
  parameters: {
    docs: {
      description: {
        story: `A menu item is given through the \`\`items\`\` prop of the \`\`MenuList\`\`.`,
      },
    },
  },
  render: args => <MenuList items={[args as MainMenuItemProps]} />,
};
