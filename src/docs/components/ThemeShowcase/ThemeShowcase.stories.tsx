import type { Meta, StoryObj } from "@storybook/nextjs";

import ThemeShowcase from "./ThemeShowcase";
import { RESET_THEME_BUTTON_VAL } from "../../../../.storybook/constants";

const meta: Meta<typeof ThemeShowcase> = {
  title: "_Hidden/ThemeDemo",
  component: ThemeShowcase,
  tags: ["!autodocs", "!dev"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof ThemeShowcase>;

export const Primary: Story = {
  render: (_, { globals }) => {
    const theme = globals.theme as string | undefined;
    return <ThemeShowcase theme={!theme || theme === RESET_THEME_BUTTON_VAL ? "basic" : theme} />;
  },
};
