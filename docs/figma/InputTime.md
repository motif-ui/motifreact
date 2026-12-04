# InputTime: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                           |
| ---------------------------------------------- | ---------------------------- |
| Page                                           | `582:22`                     |
| Component set `InputTime` (40 variants)        | `582:172`                    |
| Doc frame / Playground frame                   | `582:880` / `582:936`        |
| Sections: Documentation, Playground, Component | `582:23`, `582:24`, `582:25` |

## Properties

- Own field set cloned from InputPassword's (Motif InputText geometry): `size` × `error` / `success` / `disabled` /
  `readOnly` × `filled`. Text `value` (14:30), `placeholder` (**:**). Icon: schedule; boolean `icon`. Width 260 at every size (as InputPassword).
- The clear button has no boolean: the code always passes `clearable`, so it shows with a value and not in disabled
  or readOnly. `pill` is a radius override (`sizing/radius/round`); `editable` has no visual.
- Table: InputPassword's (column `size`, rows the five states empty and filled).
- Scenarios: picker open (TimePicker sm, 24h, bordered, with Clear and OK; 2 under the field, focus border `color/border/field-focus`; picker size map
  xs → xs, sm → xs, md → sm, lg → md), format and seconds (02:30 PM, 14:30:45), icon and pill.
- Dark: every color follows its token.
