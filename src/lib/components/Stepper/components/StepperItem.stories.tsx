import type { Meta, StoryObj } from "@storybook/nextjs";
import Stepper from "../Stepper";
import StepperItem from "./StepperItem";

const meta: Meta<typeof StepperItem> = {
  title: "Components/Stepper/Stepper.Item",
  component: Stepper.Item,
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    Story => (
      <div style={{ padding: 20 }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    index: { table: { disable: true } },
    variant: { table: { defaultValue: { summary: "[parent variant]" } } },
    icon: { table: { defaultValue: { summary: "motif_ui" } } },
    children: { control: "text", table: { type: { summary: "ReactNode" } } },
  },
  args: {
    title: "Step Title",
    children: "Step content goes here.",
  },
};

export default meta;
type Story = StoryObj<typeof StepperItem>;

export const Primary: Story = {
  render: args => (
    <Stepper defaultActiveStep={1} stepType="icon">
      <Stepper.Item {...args} title={`${args.title} Completed`} />
      <Stepper.Item {...args} />
      <Stepper.Item {...args} title={`${args.title} Upcoming`} />
    </Stepper>
  ),
};
