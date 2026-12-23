import type { Meta, StoryObj } from "@storybook/nextjs";
import { useGlobals } from "storybook/preview-api";

import LocaleShowcase from "./LocaleShowcase";
import LocaleSwitcher from "./LocaleSwitcher";

const meta: Meta<typeof LocaleShowcase> = {
  title: "_Hidden/LocaleDemo",
  component: LocaleShowcase,
  tags: ["!autodocs", "!dev"],
};

export default meta;
type Story = StoryObj<typeof LocaleShowcase>;

export const Primary: Story = {};

export const Switcher: Story = {
  render: function Render() {
    const [, updateGlobals] = useGlobals();
    return <LocaleSwitcher onLocaleChange={locale => updateGlobals({ locale })} />;
  },
};
