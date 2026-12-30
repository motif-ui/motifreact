import type { Meta, StoryObj } from "@storybook/nextjs";

import LocaleShowcase from "./LocaleShowcase";

const meta: Meta<typeof LocaleShowcase> = {
  title: "_Hidden/LocaleDemo",
  component: LocaleShowcase,
  tags: ["!autodocs", "!dev"],
};

export default meta;
type Story = StoryObj<typeof LocaleShowcase>;

export const Primary: Story = {};
