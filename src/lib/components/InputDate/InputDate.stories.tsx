import type { Meta, StoryObj } from "@storybook/nextjs";

import InputDate from "./InputDate";

const meta: Meta<typeof InputDate> = {
  title: "Components/InputDate",
  component: InputDate,
  argTypes: {
    format: { description: "Detailed in this document below..." },
    value: {
      control: false,
      table: {
        type: {
          summary: "Date | number | { month: number; year: number }",
          detail: [
            'pickerType="date" -> Date',
            'pickerType="month" -> number (0-11)',
            'pickerType="year" -> number',
            'pickerType="month-year" -> { month: number; year: number }',
          ].join("\n"),
        },
      },
    },
    pickerType: { table: { defaultValue: { summary: "date" } } },
    size: { table: { defaultValue: { summary: "md" } } },
    placeholder: { table: { defaultValue: { summary: "Reflects format prop" } } },
    firstDayOfWeek: { table: { defaultValue: { summary: "1" } } },
  },
  args: {},
};

export default meta;
type Story = StoryObj<typeof InputDate>;

export const Primary: Story = {};
