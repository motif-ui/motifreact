import type { Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType } from "react";
import DatePicker from "@/components/DatePicker";
import DateRangePicker from "@/components/DateRangePicker";
import TimePicker from "@/components/TimePicker";
import DateTimePicker from "@/components/DateTimePicker";
import DatePickerBaseline from "./baseline/Pickers/DatePicker";
import DateRangePickerBaseline from "./baseline/Pickers/DateRangePicker";
import TimePickerBaseline from "./baseline/Pickers/TimePicker";
import DateTimePickerBaseline from "./baseline/Pickers/DateTimePicker";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Props = Record<string, unknown>;
type AnyPicker = ComponentType<Props>;

const SIZES = ["xs", "sm", "md", "lg"] as const;
const TODAY = new Date();
const DAY = new Date(TODAY.getFullYear(), TODAY.getMonth(), 12);
const RANGE = [new Date(TODAY.getFullYear(), TODAY.getMonth(), 8), new Date(TODAY.getFullYear(), TODAY.getMonth(), 15)];
const TIME = { hours: 14, minutes: 30, seconds: 0 };

const sizes = (value: unknown): CompareSection<Props> => ({
  title: "Sizes",
  rows: SIZES.map(size => ({ label: size, props: { size, value } })),
});

const variants = (value: unknown): CompareSection<Props> => ({
  title: "variant",
  note: "shadow: raised like Select's list (surface-raised, elevation-2), no border. The inputs open their picker bordered.",
  rows: (["shadow", "bordered", "borderless"] as const).map(variant => ({ label: variant, props: { variant, value } })),
});

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/Pickers",
  component: TokenCompare,
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj<typeof TokenCompare>;

const story = (name: string, current: AnyPicker, next: AnyPicker, sections: CompareSection<Props>[], columnWidth: number): Story => ({
  name,
  render: () => <TokenCompare sections={sections} current={current} next={next} columnWidth={columnWidth} />,
});

const pickerTypes: CompareSection<Props> = {
  title: "pickerType",
  note: "Today has no pickerType and shows the day grid.",
  rows: (["month", "year", "month-year"] as const).map(pickerType => ({ label: pickerType, props: { pickerType } })),
};

export const DatePicker_ = story(
  "DatePicker",
  DatePickerBaseline as AnyPicker,
  DatePicker as AnyPicker,
  [sizes(DAY), variants(DAY), pickerTypes],
  440,
);

export const DateRangePicker_ = story(
  "DateRangePicker",
  DateRangePickerBaseline as AnyPicker,
  DateRangePicker as AnyPicker,
  [
    {
      title: "Sizes",
      note: "lg is wider than this column and is left out.",
      rows: (["xs", "sm", "md"] as const).map(size => ({ label: size, props: { size, value: RANGE } })),
    },
    variants(RANGE),
  ],
  720,
);

export const TimePicker_ = story(
  "TimePicker",
  TimePickerBaseline as AnyPicker,
  TimePicker as AnyPicker,
  [
    sizes(TIME),
    variants(TIME),
    { title: "format", rows: [{ label: "12h · seconds", props: { format: "12h", secondsEnabled: true, value: TIME } }] },
  ],
  440,
);

export const DateTimePicker_ = story(
  "DateTimePicker",
  DateTimePickerBaseline as AnyPicker,
  DateTimePicker as AnyPicker,
  [
    sizes(DAY),
    variants(DAY),
    { title: "format", rows: [{ label: "12h · seconds", props: { timeFormat: "12h", secondsEnabled: true, value: DAY } }] },
  ],
  440,
);
