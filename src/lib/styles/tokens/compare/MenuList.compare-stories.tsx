import type { Meta, StoryObj } from "@storybook/nextjs";
import MenuList from "@/components/MenuList";
import { MainMenuItemProps, MenuListType, MenuListVariant } from "@/components/MenuList/types";
import MenuListBaseline from "./baseline/Batch15/MenuList";
import { Size3 } from "../../../types";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Row = { type?: MenuListType; variant?: MenuListVariant; collapsed?: boolean; size?: Size3 };

const items: MainMenuItemProps[] = [
  { label: "Home", icon: "home", href: "#", active: true },
  { label: "About", icon: "info", disabled: true },
  { label: "Contact", icon: "person", href: "#", chip: { label: "New", variant: "success" }, divider: true },
  {
    label: "SubMenu",
    icon: "upload_file",
    items: [
      { label: "SubMenu 1", href: "#", active: true },
      { label: "SubMenu 2", href: "#" },
    ],
  },
  { label: "Search", icon: "search", href: "#" },
];

const frame = { height: 460 };

// Today: the old variant is the new type; the old darkMode is the closest to opposite; there is no colored menu
const current = ({ type = "solid", variant, collapsed, size }: Row) => (
  <div style={frame}>
    <MenuListBaseline
      items={items}
      variant={type}
      darkMode={variant === "opposite"}
      collapsed={collapsed}
      size={size}
      enableCollapseButton
      footer="© 2026 Motif"
    />
  </div>
);

const next = ({ type, variant, collapsed, size }: Row) => (
  <div style={frame}>
    <MenuList items={items} type={type} variant={variant} collapsed={collapsed} size={size} enableCollapseButton footer="© 2026 Motif" />
  </div>
);

const VARIANTS: MenuListVariant[] = ["primary", "secondary", "accent", "opposite"];

const sections: CompareSection<Row>[] = [
  {
    title: "type",
    note: "type is today's variant (renamed). No variant: the plain menu.",
    rows: (["solid", "underline", "textOnly"] as const).map(type => ({
      label: type === "solid" ? "solid (default)" : type,
      props: { type },
    })),
  },
  ...(["solid", "underline", "textOnly"] as const).map(type => ({
    title: `variant · type=${type}`,
    note:
      type === "solid"
        ? "variant is the menu's surface: primary, secondary and accent fill it; opposite flips its color scheme (today's darkMode is the closest). Today has no colored menu, so those cells show the plain one."
        : undefined,
    rows: VARIANTS.map(variant => ({ label: variant, props: { type, variant } })),
  })),
  {
    title: "collapsed",
    note: "Collapsing closes the open submenus; only the icons show.",
    rows: [undefined, "primary", "opposite"].map(variant => ({
      label: variant ?? "no variant",
      props: { collapsed: true, variant: variant as MenuListVariant | undefined },
    })),
  },
  {
    title: "size",
    note: "size sets the width (sizing-256 · 320 · 512); lg does not fit the column and is not shown.",
    rows: (["sm", "md"] as const).map(size => ({ label: size, props: { size } })),
  },
];

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/MenuList",
  component: TokenCompare,
  parameters: { layout: "padded" },
};

export default meta;

export const MenuList_: StoryObj<typeof TokenCompare> = {
  name: "MenuList",
  render: () => <TokenCompare sections={sections} current={current} next={next} columnWidth={340} />,
};
