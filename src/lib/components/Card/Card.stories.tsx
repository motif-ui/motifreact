import type { Meta, StoryObj } from "@storybook/nextjs";

import Card from "./Card";
import { formatStoryTransform } from "../../../utils/docUtils";

const meta: Meta<typeof Card> = {
  title: "Components/Card",
  component: Card,
  argTypes: {
    buttonsPosition: { table: { defaultValue: { summary: "right" } } },
    imagePosition: { table: { defaultValue: { summary: "left" } } },
  },
  args: {
    variant: "neutral",
    outlined: true,
    title: "Card Header Title",
    subtitle: "Motif Card Subtitle",
    avatarIcon: "folder",
    action: { icon: "download", onClick: () => console.log("Action clicked!") },
  },
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Primary: Story = {
  parameters: {
    docs: {
      source: {
        transform: formatStoryTransform("Card", ["children"]),
      },
    },
  },
};

export const Header: Story = {
  render: args => <Card {...args} imagePosition="right" image="https://picsum.photos/seed/motifui/100" />,
};

export const ActionDropdown: Story = {
  args: {
    action: {
      icon: "more_vert",
      onClick: () => console.log("Action clicked!"),
      items: [
        { label: "Edit", icon: "settings", onClick: () => console.log("Edit clicked!") },
        { label: "Share", icon: "share", onClick: () => console.log("Share clicked!") },
        { label: "Delete", icon: "delete", disabled: true },
      ],
    },
  },
};

export const Content: Story = {
  render: ({ variant, outlined }) => (
    <Card
      variant={variant}
      outlined={outlined}
      contentText="Motif Card Supporting Text"
      contentTitle="Card Content Title"
      contentSubtitle="Card Content Subtitle"
      contentLink={{ text: "Motif Link", href: "https://motif-ui.com/", targetBlank: true }}
      contentImage="https://picsum.photos/seed/motifui/400/200"
      contentActionButton={{ text: "Action", onClick: () => console.log("Contant action clicked!") }}
      contentAlternateButton={{ text: "Alternate", onClick: () => console.log("Content alternate clicked!") }}
      contentActionLink={{ text: "Motif Link", href: "https://motif-ui.com/", targetBlank: true, icon: "arrow_forward" }}
    />
  ),
};

export const HeaderAndContent: Story = {
  render: args => (
    <Card
      {...args}
      contentText="Motif Card Supporting Text"
      contentTitle="Card Content Title"
      contentSubtitle="Card Content Subtitle"
      contentLink={{ text: "Motif Link", href: "https://motif-ui.com/", targetBlank: true }}
      contentImage="https://picsum.photos/seed/motifui/400/200"
      contentActionButton={{ text: "Action", onClick: () => console.log("Content action clicked!") }}
      contentAlternateButton={{ text: "Alternate", onClick: () => console.log("Content alternate clicked!") }}
      contentActionLink={{ text: "Motif Link", href: "https://motif-ui.com/", targetBlank: true, icon: "arrow_forward" }}
    />
  ),
};

export const Filled: Story = {
  render: args => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
      {([undefined, "primary", "success"] as const).map(variant => (
        <Card
          key={variant ?? "none"}
          {...args}
          variant={variant}
          outlined={false}
          filled
          contentTitle="Card Content Title"
          contentText="Motif Card Supporting Text"
          contentActionButton={{ text: "Action", onClick: () => console.log("Content action clicked!") }}
          contentAlternateButton={{ text: "Alternate", onClick: () => console.log("Content alternate clicked!") }}
        />
      ))}
    </div>
  ),
};
