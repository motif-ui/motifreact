import type { Meta, StoryObj } from "@storybook/nextjs";

import ThemeBuilderApp from "./ThemeBuilderApp";

// Opened full screen from Customization → Theme Builder (iframe.html, without Storybook's own UI)
const meta: Meta<typeof ThemeBuilderApp> = {
  title: "_Hidden/ThemeBuilderApp",
  component: ThemeBuilderApp,
  tags: ["!autodocs", "!dev"],
  parameters: { layout: "fullscreen", ownTheme: true },
};

export default meta;
type Story = StoryObj<typeof ThemeBuilderApp>;

export const Primary: Story = {};
