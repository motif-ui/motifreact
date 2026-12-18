import type { Meta, StoryObj } from "@storybook/nextjs";

import Dashboard2 from "./Dashboard2/Dashboard2";
import dashboard1Source from "./Dashboard1/Dashboard1.tsx?raw";
import dashboard2Source from "./Dashboard2/Dashboard2.tsx?raw";
import Dashboard1 from "./Dashboard1/Dashboard1";

const meta: Meta = {
  title: "Blocks/Dashboard",
  tags: ["!autodocs", "!dev"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj;

export const Dashboard1Block: Story = {
  name: "Dashboard1",
  render: () => <Dashboard1 />,
  parameters: { docs: { source: { code: dashboard1Source, language: "tsx" } } },
};

export const Dashboard2Block: Story = {
  name: "Dashboard2",
  render: () => <Dashboard2 />,
  parameters: { docs: { source: { code: dashboard2Source, language: "tsx" } } },
};
