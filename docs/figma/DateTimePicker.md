# DateTimePicker: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                                     | ID                                     |
| -------------------------------------------------------- | -------------------------------------- |
| Page                                                     | `570:22`                               |
| Component set `DateTimePicker` (21 variants)             | `570:6925`                             |
| Part `_DateTimePicker/Tab` (8 variants)                  | `570:147`                              |
| Doc frame / Playground frame                             | `571:3679` / `571:3735`                |
| Sections: Documentation, Playground, Component, Internal | `570:23`, `570:24`, `570:25`, `570:26` |

## Properties

- Variants: `size` (md first) × `tab` (date, time; not a prop, the user switches) × `format` (24h, 12h at the time
  tab) at variant borderless (the code default), plus shadow and bordered at the date tab and `fluid=true` at md.
  Booleans `seconds · info line` (the info line's :45) and `actions`; the date tab is a `_DatePickerDayView`
  instance, the time tab a `_TimePickerContent` (label=false, exposed: its `seconds` is the Sc stripe).
- `_DateTimePicker/Tab`: `state` (default, active) × `size`, the icon exposed (calendar_month, schedule): the Tab
  underline look, padding 6 · 8 · 10 · 12 / 12 · 16 · 20 · 24, a 2px line.
- Info line: month and day `typography/text-xl · xxl · 3xl · 4xl` strongest, year and time text-{size} strongest,
  AM / PM text-xxs · xs · sm · md strong `color/text/softer`; `color/text/softer` until picked, then
  `color/primary/text`.
- The time tab cancels the gap above and below the time content, as the code does. Value Dec 12 2026, 14:30 (02:30 PM
  in 12h). Sizes match Storybook (md time tab 342 × 508, 12h 569).
- Spec: Size spec (sizes × date, time), Color spec · tabs. Scenarios: picking (nothing picked: today and **:** in
  `color/text/softer`; a day picked opens the time tab at 00:00; a time picked), month and year views (a DatePicker
  instance: the info line, tabs and actions hide), format and seconds, actions and fluid.
- Dark: every color follows its token.
