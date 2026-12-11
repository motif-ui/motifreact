# DatePicker: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                                     | ID                                     |
| -------------------------------------------------------- | -------------------------------------- |
| Page                                                     | `534:22`                               |
| Component set `DatePicker` (25 variants)                 | `535:1915`                             |
| Part `_DatePicker/Day` (40 variants)                     | `534:99`                               |
| Part `_DatePicker/HeaderButton` (8 variants)             | `546:2874`                             |
| Doc frame / Playground frame                             | `538:1354` / `538:1410`                |
| Sections: Documentation, Playground, Component, Internal | `534:23`, `534:24`, `534:25`, `534:26` |

## Properties

- Variants: `size` (md first) × `view` (day, month, year, months; code: the inner picker, months = `pickerType="month"`)
  with variant borderless (the code default), plus `variant` shadow and bordered at view=day; `fluid` (false; true only at md day borderless, 560 wide,
  rows spread).
  Boolean `actions`. The examples select Feb and 2017 (top left, away from OK).
- The day views are `_DatePickerDayView` instances (shared with DateRangePicker and DateTimePicker); month and year
  views keep their own header. The box as in `_MotifPicker`. Header: round ghost arrows (`sizing/24 … 48`, icon `sizing/icon/{size}`,
  `color/text/soft`), month and year buttons (padding space 4 · 6 · 8 · 10, `typography/text-{size}` strongest,
  `color/text/default`). Weekdays `color/text/soft`. Days: `_DatePicker/Day`, row gap space 4 · 8 · 12 · 16, column
  gap 2 · 4 · 6 · 8. Month (3 columns) and year (4 columns, 16 years) lists after a `color/border/soft` divider, cells 44 · 52 ·
  56 · 72 wide, with the size's vertical gap (space 4 · 8 · 12 · 16) above and below (code: their margin). The year
  header shows the range of its 16 years (2009 - 2024). view=months: the month list alone, no header or divider.
- `_DatePicker/Day`: `size` × `state` (default, today, selected, rangeStart, inRange, rangeEnd, previewStart, previewEnd, disabled, empty);
  previewStart / previewEnd are the ends of DateRangePicker's hover preview (strip only).
  today: `color/primary/text` + 1px `color/primary/border` inside; selected `color/primary/solid` + `color/on-primary`;
  the range strip `color/primary/overlay` reaches half the column gap to each side (code: `--mtf-date-picker-day-gap`), so
  it is seamless; days inside the strip take no hover fill.
- `_DatePicker/HeaderButton`: `type` (label, arrow) × `size`; text property `label`, the arrow's Icon exposed
  (arrow_back / arrow_forward). The set's headers are instances of it. The month label opens the month view, the
  year label the year view; the year view's label (and DateRangePicker's) opens nothing: default look, no hover.
- Day view: days of the next and previous months show `state=disabled` (30 · 1 · 2 · 3 in December 2026), as in
  the code.
- Table rows: borderless · day/month/months/year, shadow · day, bordered · day, fluid=true.
- Spec: Size spec (sizes × day, month, year), Color spec of the header buttons (default, hover, focus, not
  clickable) and of the days (default, hover `color/neutral/overlay`, focus 2px
  `color/focus-ring` inside). Scenarios: view navigation, removeActionButtons, fluid, pickerType (date, month,
  year, month-year: the view each one opens; the value type follows it). Dark: every color follows its token.
