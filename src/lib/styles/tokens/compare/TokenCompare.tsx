import { ComponentType, CSSProperties, Fragment, useEffect, useRef } from "react";
import styles from "./TokenCompare.module.scss";
import legacyTheme from "../../themes/default-theme.css?raw";
import basicTokens from "../../themes/basic.css?raw";

export type CompareRow<P> = {
  label: string;
  props: P;
  // Opens the first collapsed trigger (or an anchor marked data-compare-open) once the cell is on screen, so dropdowns,
  // popovers and tooltips are visible without interaction
  open?: boolean;
  // Paints the second list option (group labels skipped) with the component's own hover color; there is no way to force :hover
  hover?: boolean;
};

export type CompareSection<P> = { title: string; rows: CompareRow<P>[]; note?: string };

// The list is inside the cell, or a portal on document.body that carries the cell's attributes (see openInCell)
const listIn = (attributes: string) => `:is(${attributes} [role="listbox"], [role="listbox"]${attributes})`;
const HOVERED_OPTION = 'li:nth-child(2 of [role="option"])';

// The screen puts the deprecated default theme (legacy tokens and old variables) on :root; the basic column scopes the
// basic tokens to itself
const BASIC_TOKENS = basicTokens.replace(":root {", '[data-mtf-theme="basic"] {');

// On a docs page that holds a compare screen, Storybook's centered 1200px column gives way to the full width
const WIDE_DOCS = `.sbdocs-wrapper:has(.${styles.root}) { justify-content: flex-start; } .sbdocs-wrapper:has(.${styles.root}) .sbdocs-content { max-width: none; }`;

// The themes switch the mode only on :root, so the dark column and its portals switch it themselves
const DARK = '[data-mtf-color-mode="dark"]:not(:root)';
const DARK_COLUMN = `${DARK} { color-scheme: dark; } ${DARK} [data-mtf-surface="opposite"] { color-scheme: light; }`;

const PREVIEW_CSS = [
  WIDE_DOCS,
  DARK_COLUMN,
  `${listIn("[data-compare-hover]")} ${HOVERED_OPTION} { background-color: var(--theme-color-surface-light-default); }`,
  `${listIn("[data-compare-next][data-compare-hover]")} ${HOVERED_OPTION} { background-color: var(--mtf-color-neutral-overlay); }`,
].join("\n");

// An overlay rendered in a portal on document.body leaves its cell, so it gets the cell's theme, mode and preview attributes
const PORTAL_ATTRIBUTES = ["data-mtf-theme", "data-mtf-color-mode", "data-compare-next", "data-compare-hover"];
const opening = { queue: Promise.resolve() };
const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));

// Opens one cell at a time, so the portal its overlay adds to document.body can be told apart from the others
const openInCell = (cell: HTMLElement) => {
  opening.queue = opening.queue.then(async () => {
    // A dropdown opens on click; an anchor marked data-compare-open (a tooltip) opens on hover
    const trigger = cell.querySelector<HTMLElement>('[aria-expanded="false"], [data-compare-open]');
    const before = new Set(document.body.children);
    trigger?.hasAttribute("data-compare-open") ? trigger.dispatchEvent(new MouseEvent("mouseenter")) : trigger?.click();
    await nextFrame();
    await nextFrame();
    const portals = [...document.body.children].filter(element => !before.has(element));
    portals.forEach(portal =>
      PORTAL_ATTRIBUTES.forEach(name => {
        const value = cell.getAttribute(name);
        value !== null && portal.setAttribute(name, value);
      }),
    );
  });
};

// current: the component before migration (baseline/, frozen from git) · light/dark: the live component on the legacy theme
// (what existing users get) · basic: the live component on the basic theme
const COLUMNS = [
  { key: "current", title: "Today", theme: undefined, mode: undefined },
  { key: "light", title: "Legacy · Light", theme: undefined, mode: undefined },
  { key: "dark", title: "Legacy · Dark", theme: undefined, mode: "dark" },
  { key: "basic", title: "Basic · Light", theme: "basic", mode: undefined },
] as const;

type Column = (typeof COLUMNS)[number]["key"];

type CellProps<P> = { column: Column; row: CompareRow<P>; current: ComponentType<P>; next: ComponentType<P>; style: CSSProperties };

const Cell = <P extends object>({ column, row: { props, open, hover }, current: Current, next: Next, style }: CellProps<P>) => {
  const ref = useRef<HTMLDivElement>(null);
  const isNext = column !== "current";
  const { theme, mode } = COLUMNS.find(({ key }) => key === column) ?? COLUMNS[0];

  useEffect(() => {
    const cell = ref.current;
    if (!open || !cell) return;
    // An overlay chooses its placement from where its anchor is on screen when it opens, so the cell opens once it is visible
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        openInCell(cell);
      },
      // Only the vertical position counts: a wide screen scrolls sideways, so a cell may never be fully in view horizontally
      { threshold: 1, rootMargin: "0px 100000px" },
    );
    observer.observe(cell);
    return () => observer.disconnect();
  }, [open]);

  return (
    <div
      ref={ref}
      style={style}
      className={`${styles.cell} ${open ? styles.tall : ""}`}
      data-mtf-theme={theme}
      data-mtf-color-mode={mode}
      data-compare-next={isNext ? "" : undefined}
      data-compare-hover={hover ? "" : undefined}
    >
      {isNext ? <Next {...props} /> : <Current {...props} />}
    </div>
  );
};

type TokenCompareProps<P> = {
  sections: CompareSection<P>[];
  current: ComponentType<P>;
  next: ComponentType<P>;
  // The narrowest a theme column gets, for components that need more room than the default 240px
  columnWidth?: number;
};

type Line<P> = { kind: "title" | "note"; text: string } | { kind: "row"; row: CompareRow<P> };

const toLines = <P,>(sections: CompareSection<P>[]): Line<P>[] =>
  sections.flatMap(({ title, rows, note }) => [
    { kind: "title" as const, text: title },
    ...(note ? [{ kind: "note" as const, text: note }] : []),
    ...rows.map(row => ({ kind: "row" as const, row })),
  ]);

// One grid for the whole screen, every item placed on an explicit row: each column is a single panel spanning all rows,
// and the cells sit on top of it transparently
const placeAt = (line: number, column = 1, span = 1): CSSProperties => ({ gridRow: line + 2, gridColumn: `${column} / span ${span}` });

/** Renders every row four times: the pre-migration baseline, then the live component on legacy (light, dark) and on basic. */
export const TokenCompare = <P extends object>({ sections, current, next, columnWidth }: TokenCompareProps<P>) => {
  const lines = toLines(sections);

  return (
    <div className={styles.root} style={columnWidth ? ({ "--compare-column": `${columnWidth}px` } as CSSProperties) : undefined}>
      <style>{`${legacyTheme}\n${BASIC_TOKENS}\n${PREVIEW_CSS}`}</style>
      {COLUMNS.map(({ key, theme, mode }, index) => (
        <div
          key={key}
          className={`${styles.panel} ${styles[key]}`}
          data-mtf-theme={theme}
          data-mtf-color-mode={mode}
          style={{ gridRow: `2 / span ${lines.length}`, gridColumn: index + 2 }}
        />
      ))}
      <span className={styles.header} style={{ gridRow: 1, gridColumn: 1 }} />
      {COLUMNS.map(({ key, title }, index) => (
        <span key={key} className={styles.header} style={{ gridRow: 1, gridColumn: index + 2 }}>
          {title}
        </span>
      ))}
      {lines.map((line, index) =>
        line.kind === "row" ? (
          <Fragment key={`row-${index}`}>
            <span className={styles.label} style={placeAt(index)}>
              {line.row.label}
            </span>
            {COLUMNS.map(({ key }, column) => (
              <Cell key={key} column={key} row={line.row} current={current} next={next} style={placeAt(index, column + 2)} />
            ))}
          </Fragment>
        ) : (
          <span key={`${line.kind}-${index}`} className={styles[line.kind]} style={placeAt(index)}>
            {line.text}
          </span>
        ),
      )}
    </div>
  );
};
