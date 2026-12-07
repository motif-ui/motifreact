# _TimePickerContent: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                            | ID                           |
| ----------------------------------------------- | ---------------------------- |
| Page (Internal)                                 | `575:22`                     |
| Component set `_TimePickerContent` (8 variants) | `575:470`                    |
| Doc frame / Playground frame                    | `577:472` / `577:528`        |
| Sections: Documentation, Playground, Component  | `575:23`, `575:24`, `575:25` |

## Properties

- The time part shared by TimePicker and DateTimePicker's Time tab; code: `TimePickerContent`. A change here reaches
  both.
- Variants `size` (md first) × `format` (24h, 12h). Booleans `label` (the time line; DateTimePicker sets false) and
  `seconds` (secondsEnabled). The pickers expose the nested instance, so `seconds` shows in their panel.
- Fixed width per size (182 · 250 · 318 · 386), filled by the pickers. Default value 14:30(:45), 02:30 PM in 12h.
- Parts: `_TimePicker/Item` (TimePicker page).
