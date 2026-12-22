import type { Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType } from "react";
import NavBar from "@/components/NavBar";
import NavBarBaseline from "./baseline/Batch16/NavBar";
import { LOGO_URL } from "../../../../utils/constants";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Props = Record<string, unknown>;
type AnyNavBar = ComponentType<Props>;

const noop = () => {};
const logo = { imgPath: LOGO_URL, alt: "logo" };
const mainMenu = {
  items: [
    { label: "Home", icon: "home", href: "#", active: true },
    { label: "Products", items: [{ label: "Product A" }, { label: "Product B" }] },
    { label: "About", href: "#" },
  ],
};
const full: Props = {
  logo,
  mainMenu,
  search: { placeholder: "Search" },
  button: { label: "Sign in", onClick: noop },
  actionMenu: { items: [{ icon: "person", label: "Account" }], subMenuDirection: "left" },
};
// The open row: the submenu sits in the action menu, so the compare screen opens it (not the hamburger)
const withOpenMenu: Props = {
  logo,
  search: { placeholder: "Search", results: [{ text: "Result 1" }, { text: "Result 2" }] },
  actionMenu: {
    items: [{ icon: "person", label: "Account", items: [{ label: "Profile" }, { label: "Settings" }, { label: "Sign out" }] }],
    subMenuDirection: "left",
  },
};

const sections: CompareSection<Props>[] = [
  {
    title: "variant",
    note: "variant is neutral (default, the soft gray bar), primary, secondary, accent (filled) or opposite (the other mode, one step softer). info, success, warning and danger are removed; today accent and opposite do not exist, so those cells show the plain bar. On a filled bar the items are on-{variant}-soft, hovered and active on-{variant}; the button is primary on the neutral and opposite bars, neutral on the filled ones.",
    rows: (["neutral", "primary", "secondary", "accent", "opposite"] as const).map(variant => ({
      label: variant === "neutral" ? "neutral (default)" : variant,
      props: { ...full, variant },
    })),
  },
  {
    title: "Open submenu",
    note: "The submenu panel and the search results are a raised surface with a soft border, separators and elevation-2; hover neutral-overlay. Today the compare screen cannot open its menu.",
    rows: (["neutral", "primary"] as const).map(variant => ({ label: variant, props: { ...withOpenMenu, variant }, open: true })),
  },
  {
    title: "elevated",
    rows: [{ label: "elevated", props: { ...full, elevated: true } }],
  },
  {
    title: "pill",
    rows: [
      { label: "search.pill", props: { ...full, search: { placeholder: "Search", pill: true } } },
      { label: "button.pill", props: { ...full, button: { label: "Sign in", onClick: noop, pill: true } } },
    ],
  },
];

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/NavBar",
  component: TokenCompare,
  parameters: { layout: "padded" },
};

export default meta;

export const NavBar_: StoryObj<typeof TokenCompare> = {
  name: "NavBar",
  render: () => <TokenCompare sections={sections} current={NavBarBaseline as AnyNavBar} next={NavBar as AnyNavBar} columnWidth={760} />,
};
