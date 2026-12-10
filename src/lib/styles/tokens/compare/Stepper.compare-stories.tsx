import type { Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType } from "react";
import Stepper from "@/components/Stepper";
import { VariantV2 } from "../../../types";
import StepperBaseline from "./baseline/Batch16/Stepper";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Props = Record<string, unknown>;
type AnyStepper = ComponentType<Props> & { Item: ComponentType<Props> };

const VARIANTS: VariantV2[] = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];

// Every state in one stepper: completed, error, active, disabled, upcoming
const steps: Props[] = [
  { title: "Account" },
  { title: "Profile", error: true },
  { title: "Address" },
  { title: "Payment", disabled: true },
  { title: "Confirm" },
];

const render = (Component: AnyStepper) => (props: Props) => (
  <Component defaultActiveStep={2} hideNavigation {...props}>
    {steps.map((step, i) => (
      <Component.Item key={i} icon="home" {...step} />
    ))}
  </Component>
);

const sections: CompareSection<Props>[] = [
  {
    title: "stepType",
    note: "Each stepper: completed, error, active (with its ring), disabled, upcoming. Upcoming steps are a soft disc with a muted number (today white on gray); the line after a completed step takes the variant (today it stays gray).",
    rows: (["number", "dot", "icon", "text"] as const).map(stepType => ({
      label: stepType === "number" ? "number (default)" : stepType,
      props: { stepType },
    })),
  },
  {
    title: "variant",
    note: "variant is VariantV2: neutral, accent and info are new (today they have no colors).",
    rows: VARIANTS.map(variant => ({ label: variant === "primary" ? "primary (default)" : variant, props: { variant } })),
  },
  {
    title: "Layout",
    rows: [
      { label: "itemOrientation=horizontal", props: { itemOrientation: "horizontal" } },
      { label: "orientation=vertical", props: { orientation: "vertical" } },
      { label: "showCount", props: { showCount: true } },
    ],
  },
];

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/Stepper",
  component: TokenCompare,
  parameters: { layout: "padded" },
};

export default meta;

export const Stepper_: StoryObj<typeof TokenCompare> = {
  name: "Stepper",
  render: () => <TokenCompare sections={sections} current={render(StepperBaseline)} next={render(Stepper)} columnWidth={560} />,
};
