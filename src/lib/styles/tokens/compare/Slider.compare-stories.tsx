import type { Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType } from "react";
import Slider from "@/components/Slider";
import SliderRange from "@/components/SliderRange";
import SliderBaseline from "./baseline/Batch13/Slider";
import SliderRangeBaseline from "./baseline/Batch13/SliderRange";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Props = Record<string, unknown>;
type AnySlider = ComponentType<Props>;

const SIZES = ["xs", "sm", "md", "lg"] as const;
// The baseline still takes the old variants; secondary is gray there and the brand color in the new one
const VARIANTS = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"] as const;

const sections = (value: unknown, extraStates: CompareSection<Props>["rows"] = []): CompareSection<Props>[] => [
  { title: "Sizes", rows: SIZES.map(size => ({ label: size, props: { size, value } })) },
  {
    title: "variant",
    note: "Old secondary was gray: that is neutral now, and secondary is gray on legacy and the brand color on basic. neutral and accent are new.",
    rows: VARIANTS.map(variant => ({ label: variant, props: { variant, value } })),
  },
  {
    title: "States",
    rows: [
      { label: "disabled", props: { disabled: true, value } },
      { label: "readOnly", props: { readOnly: true, value } },
      ...extraStates,
    ],
  },
];

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/Slider",
  component: TokenCompare,
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj<typeof TokenCompare>;

export const Slider_: Story = {
  name: "Slider",
  render: () => (
    <TokenCompare
      sections={sections(40, [
        { label: "fill=right", props: { fill: "right", value: 40 } },
        { label: "fill=none", props: { fill: "none", value: 40 } },
      ])}
      current={SliderBaseline as AnySlider}
      next={Slider as AnySlider}
      columnWidth={320}
    />
  ),
};

export const SliderRange_: Story = {
  name: "SliderRange",
  render: () => (
    <TokenCompare
      sections={sections([20, 70])}
      current={SliderRangeBaseline as AnySlider}
      next={SliderRange as AnySlider}
      columnWidth={320}
    />
  ),
};
