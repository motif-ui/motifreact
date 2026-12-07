import type { Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType } from "react";
import Card from "@/components/Card";
import { VariantV2 } from "../../../types";
import CardBaseline from "./baseline/Batch14/Card";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Props = Record<string, unknown>;
type AnyCard = ComponentType<Props>;

const noop = () => {};
const VARIANTS: VariantV2[] = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];

const header: Props = {
  title: "Metin Tekin",
  subtitle: "metintekin@motifui.com",
  avatarText: "MT",
  action: { icon: "download", onClick: noop },
};
const content: Props = {
  contentTitle: "Card Content Title",
  contentSubtitle: "Card Content Subtitle",
  contentText: "Motif Card Supporting Text",
  contentLink: { text: "Motif Link", href: "#" },
  contentActionButton: { text: "Action", onClick: noop },
  contentAlternateButton: { text: "Alternate", onClick: noop },
  contentActionLink: { text: "Motif Link", href: "#", icon: "arrow_forward" },
};
const full: Props = { ...header, ...content };

const sections: CompareSection<Props>[] = [
  {
    title: "variant",
    note: "Today's default is secondary (a light gray card): the new card has no default, so no variant is a plain card and neutral is today's gray. A variant colors only the header and the action button; a plain or neutral header has a primary Avatar.",
    rows: [{ label: "no variant", props: full }, ...VARIANTS.map(variant => ({ label: variant, props: { ...full, variant } }))],
  },
  {
    title: "Header",
    rows: [
      { label: "icon · iconVariant=success", props: { ...header, avatarText: undefined, icon: "folder", iconVariant: "success" } },
      { label: "image right", props: { ...header, image: "https://picsum.photos/seed/motifui/96", imagePosition: "right" } },
      { label: "header only · danger", props: { ...header, variant: "danger" } },
    ],
  },
  {
    title: "Content",
    rows: [
      { label: "content image", props: { ...full, contentImage: "https://picsum.photos/seed/motifui/400/200" } },
      { label: "content only", props: content },
    ],
  },
  {
    title: "Surface",
    rows: [
      { label: "outlined", props: { ...full, outlined: true } },
      { label: "elevated", props: { ...full, elevated: true } },
      { label: "outlined · primary", props: { ...full, outlined: true, variant: "primary" } },
    ],
  },
];

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/Card",
  component: TokenCompare,
  parameters: { layout: "padded" },
};

export default meta;

export const Card_: StoryObj<typeof TokenCompare> = {
  name: "Card",
  render: () => <TokenCompare sections={sections} current={CardBaseline as AnyCard} next={Card as AnyCard} columnWidth={360} />,
};
