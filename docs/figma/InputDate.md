# InputDate: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                           |
| ---------------------------------------------- | ---------------------------- |
| Page                                           | `580:31`                     |
| Component set `InputDate` (40 variants)        | `580:107`                    |
| Doc frame / Playground frame                   | `581:561` / `581:617`        |
| Sections: Documentation, Playground, Component | `580:32`, `580:33`, `580:34` |

## Properties

- Own field set cloned from InputPassword's (Motif InputText geometry): `size` × `error` / `success` / `disabled` /
  `readOnly` × `filled`. Text `value` (12/12/2026), `placeholder` (DD/MM/YYYY). Icon: calendar_month; boolean `icon` (icon={null} hides it). Width 260 at every size (as InputPassword).
- The clear button has no boolean: the code always passes `clearable`, so it shows with a value and not in disabled
  or readOnly. `pill` is a radius override (`sizing/radius/round`); `editable` has no visual.
- Table: InputPassword's (column `size`, rows the five states empty and filled).
- Scenarios: picker open (DatePicker sm (md field), bordered, no actions, `_DatePickerDayView` inside; 2 under the field, focus border `color/border/field-focus`; picker size map
  xs → xs, sm → xs, md → sm, lg → md), icon and pill.
- Dark: every color follows its token.
