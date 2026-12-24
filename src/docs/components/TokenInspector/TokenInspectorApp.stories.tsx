import type { Meta, StoryObj } from "@storybook/nextjs";

import TokenInspectorApp from "./TokenInspectorApp";

// Opened full screen from Design → Token Inspector (iframe.html, without Storybook's own UI)
const meta: Meta<typeof TokenInspectorApp> = {
  title: "_Hidden/TokenInspectorApp",
  component: TokenInspectorApp,
  tags: ["!autodocs", "!dev"],
  parameters: { layout: "fullscreen", ownTheme: true },
};

export default meta;
type Story = StoryObj<typeof TokenInspectorApp>;

export const Primary: Story = {};
