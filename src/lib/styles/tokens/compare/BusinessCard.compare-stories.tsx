import type { Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType } from "react";
import BusinessCard from "@/components/BusinessCard";
import { VariantV2 } from "../../../types";
import BusinessCardBaseline from "./baseline/Batch14/BusinessCard";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Props = Record<string, unknown>;
type AnyCard = ComponentType<Props>;
type Row = Props & { variant?: VariantV2; looks?: Props[] };

const noop = () => {};
const VARIANTS: VariantV2[] = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];
const LOOKS: Props[] = [{}, { outline: true }, { solid: true }];

const base: Props = {
  title: "Title",
  description: "A short text to describe the card",
  icon: "folder",
  link: { text: "Link Item", href: "#" },
  iconButton: { icon: "download", onClick: noop },
};

// One cell shows the card in several looks side by side, so a variant reads in one row
const row =
  (Card: AnyCard) =>
  ({ looks = [{}], ...props }: Row) => (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
      {looks.map((look, index) => (
        <div key={index} style={{ flex: 1, minWidth: 0 }}>
          <Card {...base} {...props} {...look} />
        </div>
      ))}
    </div>
  );

const sections: CompareSection<Row>[] = [
  {
    title: "Looks",
    note: "Plain, outline, elevated and solid, in neutral (the default).",
    rows: [{ label: "plain · outline · elevated", props: { looks: [{}, { outline: true }, { elevated: true }] } }],
  },
  {
    title: "variant",
    note: "Each row: plain, outline and solid. accent is new; solid secondary is the legacy gray (today it is a dark gray).",
    rows: VARIANTS.map(variant => ({ label: variant, props: { variant, looks: LOOKS } })),
  },
  {
    title: "Content",
    rows: [
      { label: "image", props: { icon: undefined, image: "https://picsum.photos/seed/motifui/96", looks: LOOKS } },
      { label: "title · description only", props: { link: undefined, iconButton: undefined, looks: LOOKS } },
    ],
  },
  {
    title: "position",
    rows: (["left", "right"] as const).map(position => ({ label: position, props: { position, looks: LOOKS } })),
  },
];

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/BusinessCard",
  component: TokenCompare,
  parameters: { layout: "padded" },
};

export default meta;

export const BusinessCard_: StoryObj<typeof TokenCompare> = {
  name: "BusinessCard",
  render: () => (
    <TokenCompare
      sections={sections}
      current={row(BusinessCardBaseline as AnyCard)}
      next={row(BusinessCard as AnyCard)}
      columnWidth={600}
    />
  ),
};
