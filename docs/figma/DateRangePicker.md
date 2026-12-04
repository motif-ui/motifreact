# DateRangePicker: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                           | ID                                 |
| ---------------------------------------------- | ---------------------------------- |
| Page                                           | `552:1643`                         |
| Component set `DateRangePicker` (16 variants)  | `552:11583`                        |
| Doc frame / Playground frame                   | `559:7010` / `559:7066`            |
| Sections: Documentation, Playground, Component | `552:1644`, `552:1645`, `552:1646` |

## Properties

- Variants: `size` (md first) × `layout` (wide; compact = below the md screen width, not a prop) × `variant`
  (borderless, the code default, plus shadow and bordered at wide). Boolean `actions`.
- No parts of its own: each calendar is a `_DatePickerDayView` instance (prev / next, week6 on), the bar
  Dropdown and `_MotifInputText` instances (the code's RangeInput uses Motif InputText), layers named after the
  components so Dev Mode shows them.
- Box: `_MotifPicker`, twice the picker width at wide (380 · 532 · 684 · 836, a fixed width: there is no token for it).
  Selection bar: Dropdown neutral of the size (label Please choose) and two `_MotifInputText` (`calendar_month`,
  `sizing/120 · 160 · 160 · 190`, 2 apart; compact: they share the bar, lg keeps 190), the text clips (xs compact: 11/11/202, as in the code); a 1px
  `color/border/soft` line under it with the gap as padding. Calendars `sizing/space/8 · 16 · 24 · 32` apart, always
  six week rows, days of other months hidden (`state=empty`). Sizes match Storybook (md wide 684 × 558).
- Header labels open nothing (Color spec · header of DatePicker, "not clickable"); previous arrow on the first
  calendar, next on the second, both on the compact one.
- Examples: November and December 2026 (November has six week rows, so the calendars are full), range 11–18
  November, today 2 December.
- Spec: Size spec (sizes × wide, compact), Color spec · range days (committed, preview with the pointer after or
  before: `previewStart` / `previewEnd`). Scenarios: picking a range (4 steps), quick ranges (menu open, Last 7
  days picked: 26 Nov – 2 Dec), screen width, actions. The menu is the Dropdown page's `_Dropdown/Menu`, detached to
  hold five items.
- Dark: every color follows its token.
