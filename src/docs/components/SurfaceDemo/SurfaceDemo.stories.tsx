import type { Meta, StoryObj } from "@storybook/react";
import SurfaceDemo from "./SurfaceDemo";

const meta = {
  title: "_Hidden/SurfaceDemo",
  component: SurfaceDemo,
  tags: ["!autodocs", "!dev"],
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof SurfaceDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
