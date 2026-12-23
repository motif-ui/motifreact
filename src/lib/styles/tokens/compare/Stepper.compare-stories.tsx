import type { Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType } from "react";
import Stepper from "@/components/Stepper";
import { Variant } from "../../../types";
import StepperBaseline from "./baseline/Batch16/Stepper";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Props = Record<string, unknown>;
type AnyStepper = ComponentType<Props> & { Item: ComponentType<Props> };

const VARIANTS: Variant[] = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];

// Every state in one stepper: completed, error, active, disabled, upcoming
const steps: Props[] = [
  { title: "Account" },
  { title: "Profile", error: true },
  { title: "Address" },
  { title: "Payment", disabled: true },
  { title: "Confirm" },
];

// Ten steps, so the step list scrolls
const manySteps: Props[] = Array.from({ length: 10 }, (_, i) => ({ title: `Step ${i + 1}` }));

const render =
  (Component: AnyStepper) =>
  ({ items = steps, ...props }: Props & { items?: Props[] }) => (
    <Component defaultActiveStep={2} hideNavigation {...props}>
      {items.map((step, i) => (
        <Component.Item key={i} icon="home" {...step} />
      ))}
    </Component>
  );

const sections: CompareSection<Props>[] = [
  {
    title: "stepType",
    note: "Each stepper: completed, error, active (with its ring), disabled, upcoming. Upcoming steps are a soft disc with a muted number (today white on gray).",
    rows: (["number", "dot", "icon", "text"] as const).map(stepType => ({
      label: stepType === "number" ? "number (default)" : stepType,
      props: { stepType },
    })),
  },
  {
    title: "variant",
    note: "variant is Variant: neutral, accent and info are new (today they have no colors).",
    rows: VARIANTS.map(variant => ({ label: variant === "primary" ? "primary (default)" : variant, props: { variant } })),
  },
  {
    title: "Layout",
    rows: [
      { label: "itemOrientation=horizontal", props: { itemOrientation: "horizontal" } },
      { label: "orientation=vertical", props: { orientation: "vertical" } },
      { label: "showCount", props: { showCount: true } },
      { label: "item variant=success", props: { items: steps.map((step, i) => (i === 0 ? { ...step, variant: "success" } : step)) } },
      { label: "10 steps", props: { items: manySteps } },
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
