import type { Meta, StoryObj } from "@storybook/nextjs";

import InputDate from "./InputDate";

const meta: Meta<typeof InputDate> = {
  title: "Components/InputDate",
  component: InputDate,
  argTypes: {
    format: { description: "Detailed in this document below..." },
    value: { control: { type: "date" }, description: "Date for pickerType date, see the Picker type section below for the others" },
    pickerType: {
      control: { type: "select" },
      options: ["date", "month-year", "month", "year"],
      table: { defaultValue: { summary: "date" } },
    },
    size: { table: { defaultValue: { summary: "md" } } },
    placeholder: { table: { defaultValue: { summary: "Reflects format prop" } } },
    firstDayOfWeek: { table: { defaultValue: { summary: "1" } } },
  },
  args: {},
};

export default meta;
type Story = StoryObj<typeof InputDate>;

export const Primary: Story = {
  render: args => {
    const value = args.value && (args.pickerType ?? "date") === "date" ? new Date(args.value as number) : undefined;
    return <InputDate {...args} {...(value && { value })} />;
  },
};
