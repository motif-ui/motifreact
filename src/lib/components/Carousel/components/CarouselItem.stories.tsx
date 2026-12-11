import type { Meta, StoryObj } from "@storybook/nextjs";
import Carousel from "../Carousel";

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
  render: args => <Carousel height={300}>{[<Carousel.Item key="item" {...args} />]}</Carousel>,
};
