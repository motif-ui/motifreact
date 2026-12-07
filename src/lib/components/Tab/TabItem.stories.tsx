import type { Meta, StoryObj } from "@storybook/nextjs";
import TabItem from "@/components/Tab/components/TabItem";
import Tab from "@/components/Tab/Tab";

const meta: Meta<typeof TabItem> = {
  title: "Components/Tab/Tab.Item",
  component: TabItem,
  args: {
    id: "home",
    title: "Tab 1",
    icon: "home",
  },
};

export default meta;
type Story = StoryObj<typeof TabItem>;

export const Primary: Story = {
  parameters: {
    docs: {
      description: {
        story: `A tab item is given through the \`\`tabs\`\` prop of the \`\`Tab\`\`.`,
      },
    },
  },
  render: args => <Tab defaultTabId={args.id} tabs={[args]} />,
};
