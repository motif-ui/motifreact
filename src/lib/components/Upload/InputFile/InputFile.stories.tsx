import type { Meta, StoryObj } from "@storybook/nextjs";
import InputFile from "@/components/Upload/InputFile";
import { MIME_TYPES } from "@/components/Upload/constants";

const meta: Meta<typeof InputFile> = {
  title: "Components/InputFile",
  component: InputFile,
  argTypes: {
    accept: { table: { defaultValue: { summary: MIME_TYPES.ALL } } },
    size: { table: { defaultValue: { summary: "md" } } },
    multiple: { table: { defaultValue: { summary: "false" } } },
    placeholder: { table: { defaultValue: { summary: "Select file" } } },
    pill: { table: { defaultValue: { summary: "false" } } },
  },
};

export default meta;
type Story = StoryObj<typeof InputFile>;

export const Primary: Story = {};
