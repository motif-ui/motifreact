import type { Meta, StoryObj } from "@storybook/nextjs";
import Accordion from "@/components/Accordion";

const meta: Meta<typeof Accordion.Group> = {
  title: "Components/Accordion/Accordion.Group",
  component: Accordion.Group,
  decorators: [
    Story => (
      <div style={{ width: 300 }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    multiExpand: { table: { defaultValue: { summary: "false" } } },
    condensed: { table: { defaultValue: { summary: "false" } } },
    children: { control: false },
  },
  args: {
    children: [
      <Accordion
        key="1"
        index={1}
        title="Accordion 1"
        icon="person"
        text="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae fermentum arcu, vitae dignissim quam."
      />,
      <Accordion
        key="2"
        index={2}
        title="Accordion 2"
        icon="folder"
        text="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae fermentum arcu, vitae dignissim quam."
      />,
      <Accordion
        key="3"
        index={3}
        title="Accordion 3"
        icon="home"
        text="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae fermentum arcu, vitae dignissim quam."
      />,
    ],
  },
};

export default meta;
type Story = StoryObj<typeof Accordion.Group>;

export const Primary: Story = {
  parameters: {
    docs: {
      description: {
        story: `\`\`Accordion.Group\`\` is used to provide grouping functionalities such as single expand at a time and
        condensed mode. There must be at least two \`\`Accordion\`\` items inside and each one of them should have its
        index prop set correctly.
          `,
      },
    },
  },
};
