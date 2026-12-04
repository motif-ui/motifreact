# _DatePickerDayView: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                            | ID                           |
| ----------------------------------------------- | ---------------------------- |
| Page (Internal)                                 | `574:22`                     |
| Component set `_DatePickerDayView` (5 variants) | `574:596`                    |
| Doc frame / Playground frame                    | `576:927` / `576:983`        |
| Sections: Documentation, Playground, Component  | `574:23`, `574:24`, `574:25` |

## Properties

- The day view shared by DatePicker (day view), DateRangePicker (each calendar) and DateTimePicker (Date tab); code:
  `DaySelector`. A change here reaches all three.
- Variants `size` (md first) and `fluid` (md only: the weekday row and the weeks spread). Booleans `prev`, `next`
  (the arrows sit in fixed `prevSlot` / `nextSlot` frames, so the labels stay centered when one hides) and `week6`
  (the sixth week, hidden by default).
- Default content: December 2026, today the 2nd, the 12th selected, the other months' days `state=disabled` (as
  DatePicker shows them). DateRangePicker overrides every day (`empty` outside the month, week6 on).
- Parts: `_DatePicker/HeaderButton`, `_DatePicker/Day` (DatePicker page).
