# TimePicker: Figma notes (maintained by AI, do not edit by hand)

## Nodes

| What                                                     | ID                                     |
| -------------------------------------------------------- | -------------------------------------- |
| Page                                                     | `567:22`                               |
| Component set `TimePicker` (17 variants)                 | `568:4804`                             |
| Part `_TimePicker/Item` (16 variants)                    | `567:59`                               |
| Doc frame / Playground frame                             | `569:1896` / `569:1952`                |
| Sections: Documentation, Playground, Component, Internal | `567:23`, `567:24`, `567:25`, `567:26` |

## Properties

- Variants: `size` (md first) × `format` (24h, 12h) at variant borderless (the code default), plus `variant` shadow
  and bordered at 24h, and `fluid=true` at md (560 wide, content centered). Boolean `actions`. The content is a `_TimePickerContent` instance
  (exposed: its `seconds` is secondsEnabled).
- `_TimePicker/Item`: `type` (number, period) × `state` (default, selected) × `size`, text property `label`.
- Box: `_MotifPicker`; the content cancels the box gap, so the stripes touch the actions' line. Time line
  `typography/text-xl · xxl · 3xl · 4xl` strongest `color/primary/text`, the gap under it. Hr / Mn / Sc row
  `color/surface/subtle`, text-{size} strong `color/text/soft`, as wide as the cells, `sizing/space/8 · 12 · 16 · 24`
  apart. Stripes: cells `sizing/32 · 40 · 48 · 56` × `sizing/24 · 32 · 36 · 40`, 2 · 2 · 2 · 4 apart, padding
  2 · 4 · 4 · 6 / 4 · 6 · 8 · 12, clipped at 7.7 cells (199 · 260 · 291 · 336). AM / PM: padding 2 · 4 · 6 · 8 /
  4 · 8 · 12 · 16, 8 · 12 · 12 · 12 apart, a `color/border/soft` line above. Actions spread (Clear left, OK right).
- Value shown: 14:30(:45) in 24h, 02:30 PM in 12h; each stripe has its value at the top, as the code scrolls it on
  opening. Sizes match Storybook (md 342 × 464, 12h 525).
- Spec: Size spec (sizes × 24h, 12h with seconds), Color spec (number and period, default and selected × default,
  hover, focus). Scenarios: value (none: `__ : __`, stripes from 00), format and seconds, actions, fluid.
- Dark: every color follows its token.
