import type { Meta, StoryObj } from "@storybook/nextjs";

import DatePicker from "./DatePicker";
import type { ComponentProps } from "react";

const meta: Meta<typeof DatePicker> = {
  title: "Components/DatePicker",
  component: DatePicker,
  argTypes: {
    value: { control: { type: "date" } },
    pickerType: {
      control: { type: "radio" },
      options: ["date", "month", "year", "month-year"],
      table: { defaultValue: { summary: "date" } },
    },
    variant: { table: { defaultValue: { summary: "borderless" } } },
    size: { table: { defaultValue: { summary: "md" } } },
    firstDayOfWeek: { table: { defaultValue: { summary: "1" } } },
  },
  args: {
    variant: "shadow",
  },
};

export default meta;
type Story = StoryObj<typeof DatePicker>;

const toValue = (args: ComponentProps<typeof DatePicker>) => {
  const date = args.value ? new Date(args.value as unknown as number) : undefined;
  const values = {
    date,
    month: date && { month: date.getMonth() },
    year: date && { year: date.getFullYear() },
    "month-year": date && { month: date.getMonth(), year: date.getFullYear() },
  };
  return values[args.pickerType ?? "date"];
};

export const Primary: Story = {
  parameters: {
    chromatic: { disableSnapshot: true },
  },
  render: args => <DatePicker key={args.pickerType} {...args} value={toValue(args)} />,
};

export const PrimaryStaticForChromatic: Story = {
  tags: ["!autodocs", "!dev"],
  args: { value: new Date(2013, 1, 18) },
};

export const MonthStaticForChromatic: Story = {
  tags: ["!autodocs", "!dev"],
  args: { pickerType: "month", value: { month: 1 } },
};

export const YearStaticForChromatic: Story = {
  tags: ["!autodocs", "!dev"],
  args: { pickerType: "year", value: { year: 2013 } },
};

export const MonthYearStaticForChromatic: Story = {
  tags: ["!autodocs", "!dev"],
  args: { pickerType: "month-year", value: { month: 1, year: 2013 } },
};
