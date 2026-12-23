import type { Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType, ReactElement } from "react";
import PinCode from "@/components/PinCode/PinCode";
import PinCodeBaseline from "./baseline/PinCode/PinCode";
import { CompareSection, TokenCompare } from "./TokenCompare";

const SIZES = ["xs", "sm", "md", "lg"] as const;
type Props = {
  size?: (typeof SIZES)[number];
  circle?: boolean;
  error?: boolean;
  success?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  maskType?: "asterisks" | "number";
  items?: "masked" | "disabled";
};
type AnyPin = ComponentType<Props & { children: ReactElement[]; value?: string[] } & Record<string, unknown>> & {
  Item: ComponentType<Record<string, unknown>>;
};

// Four characters, a space and two more; the first two are filled. items masks the 2nd and 4th (masked and disabled)
// or disables the 3rd
const itemProps = (items: Props["items"], i: number) =>
  items === "masked" ? (i % 2 === 1 ? { masked: true, disabled: true } : {}) : { disabled: items === "disabled" && i === 2 };

const render = (Pin: AnyPin) => {
  const Rendered = ({ items, ...props }: Props) => (
    <Pin {...props} value={["1", "2", "", "", "", "", ""]}>
      {[
        ...[0, 1, 2, 3].map(i => <Pin.Item key={`a${i}`} {...itemProps(items, i)} />),
        <Pin.Item key="space" space />,
        ...[0, 1].map(i => <Pin.Item key={`b${i}`} />),
      ]}
    </Pin>
  );
  return Rendered;
};

const sections: CompareSection<Props>[] = [
  { title: "Sizes", rows: SIZES.map(size => ({ label: size, props: { size } })) },
  {
    title: "States",
    rows: [
      { label: "default", props: {} },
      { label: "circle", props: { circle: true } },
      { label: "error", props: { error: true } },
      { label: "success", props: { success: true } },
      { label: "disabled", props: { disabled: true } },
      { label: "readOnly", props: { readOnly: true } },
    ],
  },
  {
    title: "Items",
    rows: [
      { label: "masked, asterisks", props: { items: "masked", maskType: "asterisks" } },
      { label: "masked, number", props: { items: "masked", maskType: "number" } },
      { label: "one item disabled", props: { items: "disabled" } },
    ],
  },
];

const meta: Meta<typeof TokenCompare> = { title: "Token Compare/PinCode", component: TokenCompare, parameters: { layout: "padded" } };
export default meta;

export const PinCode_: StoryObj<typeof TokenCompare> = {
  name: "PinCode",
  render: () => (
    <TokenCompare
      sections={sections}
      current={render(PinCodeBaseline as unknown as AnyPin)}
      next={render(PinCode as unknown as AnyPin)}
      columnWidth={480}
    />
  ),
};
