import type { Meta, StoryObj } from "@storybook/nextjs";
import { ComponentType } from "react";
import Table from "@/components/Table";
import TableBaseline from "./baseline/Batch13/Table";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Props = Record<string, unknown>;
type AnyTable = ComponentType<Props>;
type RowData = { name: string; city: string; age: number; color?: string };

const columns = [
  { title: "Name", dataKey: "name", sorting: {} },
  { title: "City", dataKey: "city" },
  { title: "Age", dataKey: "age", footer: { render: () => "Total 3" } },
];
const data: RowData[] = [
  { name: "Ada", city: "Ankara", age: 34, color: "primary" },
  { name: "Can", city: "İzmir", age: 28, color: "secondary" },
  { name: "Ece", city: "Bursa", age: 41, color: "success" },
];
const base: Props = { columns, data, fluid: true };
const ROW_COLORS = ["neutral", "primary", "secondary", "accent", "info", "success", "warning", "danger"];

const sections: CompareSection<Props>[] = [
  {
    title: "Content",
    rows: [
      { label: "default", props: base },
      { label: "title · subtitle", props: { ...base, title: "Team", subtitle: "3 people" } },
      { label: "striped", props: { ...base, striped: true } },
      { label: "selectable", props: { ...base, selectable: true, selectionKey: "name", defaultSelectedIds: ["Can"] } },
    ],
  },
  {
    title: "Filters and pages",
    rows: [
      {
        label: "filterableTable · column filters",
        props: { ...base, filterableTable: true, columns: columns.map(column => ({ ...column, filter: true })) },
      },
      { label: "pagination", props: { ...base, data: [...data, ...data, ...data], pagination: { rowsPerPage: 3 } } },
    ],
  },
  {
    title: "States",
    rows: [
      { label: "loading", props: { ...base, loading: true } },
      { label: "empty · emptyMessage", props: { ...base, data: [], emptyMessage: "No people found" } },
    ],
  },
  {
    title: "Header background",
    rows: (["transparent", "solid", "opposite"] as const).map(bg => ({
      label: bg,
      props: { ...base, headerColsBackground: bg, footerColsBackground: bg },
    })),
  },
  {
    title: "border",
    rows: (["cellBorders", "rowBorders"] as const).flatMap(border => [
      { label: border, props: { ...base, border } },
      { label: `${border} · opposite`, props: { ...base, border, headerColsBackground: "opposite", footerColsBackground: "opposite" } },
    ]),
  },
  {
    title: "Row colors",
    note: "RowColor is Variant: light became neutral, accent is new. secondary stays gray on legacy and is the brand color on basic. Today has no neutral or accent, so those rows are white there.",
    rows: [
      {
        label: "rowColorCallback",
        props: {
          ...base,
          data: ROW_COLORS.map((color, i) => ({ name: color, city: "—", age: 20 + i, color })),
          rowColorCallback: (row: RowData) => row.color,
        },
      },
    ],
  },
];

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/Table",
  component: TokenCompare,
  parameters: { layout: "padded" },
};

export default meta;

export const Table_: StoryObj<typeof TokenCompare> = {
  name: "Table",
  render: () => <TokenCompare sections={sections} current={TableBaseline as AnyTable} next={Table as AnyTable} columnWidth={440} />,
};
