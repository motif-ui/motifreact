# InputDateRange: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                           |
| ---------------------------------------------- | ---------------------------- |
| Page                                           | `584:22`                     |
| Component set `InputDateRange` (40 variants)   | `584:411`                    |
| Doc frame / Playground frame                   | `584:1542` / `584:1598`      |
| Sections: Documentation, Playground, Component | `584:23`, `584:24`, `584:25` |

## Properties

- Own field set cloned from InputPassword's (Motif InputText geometry): `size` × `error` / `success` / `disabled` /
  `readOnly` × `filled`. Text `value` (11/11/2026 ⮕ 18/11/2026), `placeholder` (__ / __ / ____ ⮕ __ / __ / ____). Icon: calendar_expand_horizontal; boolean `icon`. Widths: md 285, lg 324 (xs, sm 260) so the range fits; in code the field takes its container's width and clips.
- The clear button has no boolean: the code always passes `clearable`, so it shows with a value and not in disabled
  or readOnly. `pill` is a radius override (`sizing/radius/round`); `editable` has no visual.
- Table: InputPassword's (column `size`, rows the five states empty and filled).
- Scenarios: picker open (DateRangePicker sm, wide, bordered, with Clear and OK; 2 under the field, focus border `color/border/field-focus`; picker size map
  xs → xs, sm → xs, md → sm, lg → md), icon and pill.
- Dark: every color follows its token.
