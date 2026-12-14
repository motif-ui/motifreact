import type { Meta, StoryObj } from "@storybook/nextjs";
import DatePicker from "./DatePicker";
import type { DatePickerProps, DatePickerType } from "./types";

type StoryArgs = DatePickerProps<DatePickerType>;

const meta: Meta<StoryArgs> = {
  title: "Components/DatePicker",
  component: DatePicker,
  argTypes: {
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
    variant: { table: { defaultValue: { summary: "borderless" } } },
    size: { table: { defaultValue: { summary: "md" } } },
    firstDayOfWeek: { table: { defaultValue: { summary: "1" } } },
    pickerType: { table: { defaultValue: { summary: "date" } } },
    onOkClick: {
      table: {
        type: { summary: "(date?: Date | number | { month: number; year: number }) => void" },
      },
    },
    onDateChange: {
      table: {
        type: { summary: "(date?: Date | number | { month: number; year: number }) => void" },
      },
    },
  },
  args: {
    variant: "shadow",
  },
};

export default meta;
type Story = StoryObj<StoryArgs>;

export const Primary: Story = {
  render: args => <DatePicker key={args.pickerType} {...args} />,
  parameters: {
    chromatic: { disableSnapshot: true },
  },
};

export const PrimaryStaticForChromatic: Story = {
  tags: ["!autodocs", "!dev"],
  args: { value: new Date(2013, 1, 18) },
};

export const MonthStaticForChromatic: Story = {
  tags: ["!autodocs", "!dev"],
  args: { pickerType: "month", value: 1 },
};

export const YearStaticForChromatic: Story = {
  tags: ["!autodocs", "!dev"],
  args: { pickerType: "year", value: 2013 },
};

export const MonthYearStaticForChromatic: Story = {
  tags: ["!autodocs", "!dev"],
  args: { pickerType: "month-year", value: { month: 1, year: 2013 } },
};
