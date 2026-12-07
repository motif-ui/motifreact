import type { Meta, StoryObj } from "@storybook/nextjs";
import DropdownMenuItem from "@/components/Dropdown/components/DropdownMenuItem";
import Dropdown from "@/components/Dropdown/Dropdown";

const meta: Meta<typeof DropdownMenuItem> = {
  title: "Components/Dropdown/Dropdown.Item",
  component: DropdownMenuItem,
  args: {
    label: "Item With Icon",
    icon: "home",
    action: () => alert("Item Clicked"),
  },
};

export default meta;
type Story = StoryObj<typeof DropdownMenuItem>;

export const Primary: Story = {
  parameters: {
    docs: {
      description: {
        story: `A dropdown item is given through the \`\`items\`\` prop of the \`\`Dropdown\`\`.`,
      },
    },
  },
  render: args => <Dropdown label="Dropdown Menu" items={[{ ...args, header: args.header || undefined }]} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};
