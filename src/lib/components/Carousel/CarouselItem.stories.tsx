import type { Meta, StoryObj } from "@storybook/nextjs";
import Carousel from "./Carousel";

const meta: Meta<typeof Carousel.Item> = {
  title: "Components/Carousel/Carousel.Item",
  component: Carousel.Item,
  argTypes: {
    children: { control: false },
  },
  args: {
    title: "Slide Title",
    subtitle: "This is the subtitle of the slide",
    children: <img src="https://picsum.photos/id/114/700/500" alt="Slide" />,
  },
};

export default meta;
type Story = StoryObj<typeof Carousel.Item>;

export const Primary: Story = {
  parameters: {
    docs: {
      description: {
        story: `\`\`Carousel.Item\`\` is a single slide of the \`\`Carousel\`\`. \`\`title\`\` and \`\`subtitle\`\` are
        shown over the slide content when given. Any element can be used as the content.
          `,
      },
    },
  },
  render: args => <Carousel height={500}>{[<Carousel.Item key="item" {...args} />]}</Carousel>,
};
