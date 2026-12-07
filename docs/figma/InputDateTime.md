# InputDateTime: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                           |
| ---------------------------------------------- | ---------------------------- |
| Page                                           | `583:22`                     |
| Component set `InputDateTime` (40 variants)    | `583:277`                    |
| Doc frame / Playground frame                   | `583:1158` / `583:1214`      |
| Sections: Documentation, Playground, Component | `583:23`, `583:24`, `583:25` |

## Properties

- Own field set cloned from InputPassword's (Motif InputText geometry): `size` × `error` / `success` / `disabled` /
  `readOnly` × `filled`. Text `value` (12/12/2026 14:30), `placeholder` (DD/MM/YYYY **:**). Icon: event (fixed, no prop, not exposed); boolean none. Width 260 at every size (as InputPassword).
- The clear button has no boolean: the code always passes `clearable`, so it shows with a value and not in disabled
  or readOnly. `pill` is a radius override (`sizing/radius/round`); `editable` has no visual.
- Table: InputPassword's (column `size`, rows the five states empty and filled).
- Scenarios: picker open (DateTimePicker sm, date tab, bordered, no actions; 2 under the field, focus border `color/border/field-focus`; picker size map
  xs → xs, sm → xs, md → sm, lg → md), format and seconds, pill.
- Dark: every color follows its token.
