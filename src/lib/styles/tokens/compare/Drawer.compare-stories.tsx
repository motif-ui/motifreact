import type { Meta, StoryObj } from "@storybook/nextjs";
import nextStyles from "@/components/Drawer/Drawer.module.scss";
import { DrawerProps } from "@/components/Drawer/types";
import { MotifIconButton } from "@/components/Motif/Icon";
import currentStyles from "./baseline/Batch13/Drawer/DrawerBaseline.module.scss";
import { sanitizeModuleRootClasses } from "../../../../utils/cssUtils";
import { CompareSection, TokenCompare } from "./TokenCompare";

type Row = Omit<DrawerProps, "children" | "open"> & { text?: string };

// Drawer portals into document.body with position: fixed, so the preview draws the same markup in place with each
// version's own classes
const preview =
  (styles: Readonly<Record<string, string>>) =>
  ({ position = "left", size = "sm", title, closable, includePadding, removeBackdrop, text }: Row) => (
    <div
      className={sanitizeModuleRootClasses(styles, undefined, [
        "show",
        position,
        size,
        includePadding && "includePadding",
        removeBackdrop && "removeBackdrop",
      ])}
      style={{ position: "relative", inset: "auto", zIndex: 0, padding: 24, height: 320 }}
    >
      <aside className={styles.drawer} style={{ position: "relative", inset: "auto", transform: "none", height: "100%" }}>
        {(title || closable) && (
          <div className={styles.header}>
            {title && <span className={styles.headerTitle}>{title}</span>}
            {closable && <MotifIconButton name="close" size="lg" className={styles.closeButton} />}
          </div>
        )}
        <div className={styles.content}>{text}</div>
      </aside>
    </div>
  );

const TEXT = "Filters apply to every list on the page. Clear them to see all the records again.";
const base: Row = { title: "Filters", closable: true, includePadding: true, text: TEXT };

const sections: CompareSection<Row>[] = [
  {
    title: "Content",
    rows: [
      { label: "default", props: base },
      { label: "title only", props: { ...base, closable: false } },
      { label: "no header", props: { ...base, title: undefined, closable: false } },
      { label: "no padding", props: { ...base, includePadding: false } },
      { label: "removeBackdrop", props: { ...base, removeBackdrop: true } },
    ],
  },
  {
    title: "position",
    note: "Only the inner edges are rounded; the box keeps its own height here.",
    rows: [{ label: "right", props: { ...base, position: "right" } }],
  },
  {
    title: "Scrolling content",
    rows: [{ label: "long text", props: { ...base, text: Array(10).fill(TEXT).join(" ") } }],
  },
];

const meta: Meta<typeof TokenCompare> = {
  title: "Token Compare/Drawer",
  component: TokenCompare,
  parameters: { layout: "padded" },
};

export default meta;

export const Drawer_: StoryObj<typeof TokenCompare> = {
  name: "Drawer",
  render: () => <TokenCompare sections={sections} current={preview(currentStyles)} next={preview(nextStyles)} columnWidth={400} />,
};
