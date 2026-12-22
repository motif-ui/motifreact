import type { Meta, StoryObj } from "@storybook/nextjs";
import InputFile from "@/components/InputFile/index.ts";

const meta: Meta<typeof InputFile> = {
  title: "Components/InputFile",
  component: InputFile,
  argTypes: {
    size: { table: { defaultValue: { summary: "md" } } },
  },
};

export default meta;
type Story = StoryObj<typeof InputFile>;

export const Primary: Story = {};
