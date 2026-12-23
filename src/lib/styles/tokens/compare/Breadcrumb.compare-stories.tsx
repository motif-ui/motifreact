import type { Meta, StoryObj } from "@storybook/nextjs";
import Breadcrumb from "@/components/Breadcrumb/Breadcrumb";
import { BreadcrumbProps } from "@/components/Breadcrumb/types";
import BreadcrumbBaseline from "./baseline/Breadcrumb/Breadcrumb";
import { CompareSection, TokenCompare } from "./TokenCompare";

const items = [
  { label: "Home", path: "#" },
  { label: "Services", path: "#" },
  { label: "Applications", path: "#" },
  { label: "New application" },
];

const sections: CompareSection<BreadcrumbProps>[] = [
  {
    title: "States",
    note: "The link hover color cannot be shown statically; hover over it in Storybook.",
    rows: [
      { label: "Not collapsed (maxVisibleItems 4)", props: { items, maxVisibleItems: 4 } },
      { label: "Default (collapsed, 3)", props: { items } },
      { label: "Collapsed, right (3)", props: { items, maxVisibleItems: 3, collapsedPosition: "right" } },
      { label: "homeIcon=dashboard", props: { items, maxVisibleItems: 4, homeIcon: "dashboard" } },
    ],
  },
];

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/Breadcrumb",
  component: TokenCompare,
  parameters: { layout: "padded" },
};

export default meta;

export const Breadcrumb_: StoryObj<typeof TokenCompare> = {
  name: "Breadcrumb",
  render: () => <TokenCompare sections={sections} current={BreadcrumbBaseline} next={Breadcrumb} />,
};
