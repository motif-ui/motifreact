import type { Meta, StoryObj } from "@storybook/nextjs";
import PinCode from "./PinCode";

const meta: Meta<typeof PinCode.Item> = {
  title: "Components/PinCode/PinCode.Item",
  component: PinCode.Item,
  argTypes: {
    masked: { table: { defaultValue: { summary: "false" } } },
    disabled: { table: { defaultValue: { summary: "false" } } },
    space: { table: { defaultValue: { summary: "false" } } },
  },
  args: {},
};

export default meta;
type Story = StoryObj<typeof PinCode.Item>;

export const Primary: Story = {
  parameters: {
    docs: {
      description: {
        story: `\`\`PinCode.Item\`\` is a single input of the \`\`PinCode\`\`.`,
      },
    },
  },
  render: args => <PinCode>{[<PinCode.Item key="item" {...args} />]}</PinCode>,
};
