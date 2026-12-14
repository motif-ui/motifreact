import type { Meta, StoryObj } from "@storybook/nextjs";
import Accordion from "@/components/Accordion";

const meta: Meta<typeof Accordion.Group> = {
  title: "Components/Accordion/Accordion.Group",
  component: Accordion.Group,
  argTypes: {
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
    ],
  },
};

export default meta;
type Story = StoryObj<typeof Accordion.Group>;

export const Primary: Story = {};
