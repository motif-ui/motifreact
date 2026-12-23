import type { Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType, useEffect, useRef } from "react";
import Button from "@/components/Button";
import Card from "@/components/Card";
import IconButton from "@/components/IconButton";
import { Variant } from "../../../types";
import CardBaseline from "./baseline/Batch14/Card";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Props = Record<string, unknown>;
type AnyCard = ComponentType<Props>;

const noop = () => {};
const VARIANTS: Variant[] = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];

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
const image = "https://picsum.photos/seed/motifui/96";
const buttons = [<Button key="save" label="Save" pill />, <IconButton key="download" name="download" />];
const actionItems = [{ label: "Share", icon: "share" }, { label: "Edit" }, { label: "Delete", disabled: true }];
const POSITIONS = ["left", "center", "right", "spaceBetween", "stretch"] as const;

// The header action has no aria-expanded, so the screen's open row cannot find it; the live card marks it here
const NextCard = (props: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const hasItems = !!(props.action as { items?: unknown[] } | undefined)?.items?.length;
  useEffect(() => {
    hasItems && ref.current?.querySelector("button")?.setAttribute("aria-expanded", "false");
  }, [hasItems]);
  return (
    <div ref={ref} style={{ display: "contents" }}>
      <Card {...props} />
    </div>
  );
};

const sections: CompareSection<Props>[] = [
  {
    title: "variant",
    note: "Today's default is secondary (a light gray card): the new card has no default, so no variant is a plain card and neutral is today's gray. A variant colors only the header, the action button and the alternate button; a plain or neutral header has a primary Avatar.",
    rows: [{ label: "no variant", props: full }, ...VARIANTS.map(variant => ({ label: variant, props: { ...full, variant } }))],
  },
  {
    title: "filled",
    note: "filled paints the whole card in the variant's soft color, neutral without a variant: today's default gray card. Today has no filled and shows its own default.",
    rows: [
      { label: "filled", props: { ...full, filled: true } },
      ...(["primary", "success", "warning"] as const).map(variant => ({
        label: `filled · ${variant}`,
        props: { ...full, variant, filled: true },
      })),
    ],
  },
  {
    title: "Header",
    note: "Today's header action has no items, so only the live card opens a dropdown.",
    rows: [
      { label: "icon · iconVariant=success", props: { ...header, avatarText: undefined, icon: "folder", iconVariant: "success" } },
      { label: "avatarIcon", props: { ...header, avatarText: undefined, avatarIcon: "folder" } },
      { label: "image left", props: { ...header, image } },
      { label: "image right", props: { ...header, image, imagePosition: "right" } },
      { label: "header only · danger", props: { ...header, variant: "danger" } },
      { label: "action items", props: { ...header, action: { icon: "more_vert", onClick: noop, items: actionItems } }, open: true },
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
    title: "buttonsPosition",
    note: "The buttons prop adds its own buttons after the action and alternate buttons; right is the default.",
    rows: POSITIONS.map(buttonsPosition => ({
      label: buttonsPosition,
      props: {
        contentText: content.contentText,
        contentActionButton: content.contentActionButton,
        contentAlternateButton: content.contentAlternateButton,
        buttons,
        buttonsPosition,
      },
    })),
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
  render: () => <TokenCompare sections={sections} current={CardBaseline as AnyCard} next={NextCard} columnWidth={360} />,
};
