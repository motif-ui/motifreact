# Table: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                                     | ID                                         |
| -------------------------------------------------------- | ------------------------------------------ |
| Page                                                     | `597:286`                                  |
| Component set `Table` (6 variants)                       | `597:956`                                  |
| Part `_Table/HeaderCell` (6 variants)                    | `597:365`                                  |
| Part `_Table/Cell` (22 variants)                         | `597:432`                                  |
| Part `_Table/FooterCell` (6 variants)                    | `597:451`                                  |
| Scenarios (group)                                        | `599:907`                                  |
| Doc frame / Playground frame                             | `601:763` / `601:819`                      |
| Sections: Documentation, Playground, Component, Internal | `597:287`, `597:288`, `597:289`, `597:290` |

## Properties

- Variants: `border` (cellBorders default, rowBorders) × `headerColsBackground` (solid default, transparent,
  opposite; the footer takes the same). Three columns of 160 (the code sizes them by content or evenly), three rows,
  the footer row (the first two cells absorbed) and the total records line.
- Parts, padding 12 / 8 (`sizing/layout`), lines `color/border/soft` 1px included in layout (cell: right and bottom,
  row: bottom):
  - `_Table/HeaderCell`: `background` × `border`; label-md strongest `color/text/strong` (opposite:
    `color/surface/contrast` + `color/text/on-contrast`); text `label`, boolean `sorting` (IconButton sm, expand_all: strong, negative
    on opposite; Design properties type `Sorting`, the column's sorting object).
  - `_Table/Cell`: `state` (default, striped `color/surface/subtle`, selected `color/primary/overlay`, a Variant row color
    `{variant}/soft`) × `border`; body-sm `color/text/default`; text `value`.
  - `_Table/FooterCell`: as the header cell, text to the right.
- The table fills `color/surface/raised`. cellBorders: the table is clipped by a 1px `color/border/soft` outline with radius md; rowBorders: a top line.
- Hover (hoverable) is a Scenarios override: the row's own tone one step darker (`color/neutral/overlay-hover` for plain
  and striped rows, `color/primary/overlay-hover` selected, `{variant}/overlay-hover` row colors), never on a rowSpan cell
  (drawn with a rowSpan table).
- cellBorders: the outline draws the outer edges, so the last column has no right line and the last row no bottom line
  (instance overrides); no doubled 2px edge.
- opposite + cellBorders: the head and foot rows draw the outer edges in `color/surface/contrast` (as the code), the
  body rows `color/border/soft`.
- Scenarios: title and subtitle, striped, selectable (Checkbox md without label, partial in the header), row colors,
  hover with rowSpan, filterableTable, column filters and both (InputText sm), footer line (default, hideTotalRecords, pagination left /
  center / right), pagination (footer 60 high, 8 under the table), loading
  (Skeleton, three bars),
  no data.
- Dark: every color follows its token.

## Not in Figma yet

- `columns[].customFilter`: a filter IconButton sm (`filter_alt`) after the sort button in the header cell (strong,
  negative on opposite, primary while a filter is applied) opens a Popover with a Form xs, padded `sizing/space-12`: the
  `fields` inputs stacked, then the neutral clear and the primary submit Button on the right. The header cell part and a
  Scenarios cell need the Figma sync.
- `columns[].customFilter.fields`: the popover's inputs, content given by the consumer.
- `columns[].customFilter.submitButtonLabel`: the submit Button's text, the Form's default when not given.
- `columns[].customFilter.match`, `columns[].customFilter.onChange`: behavior, no Figma counterpart.
